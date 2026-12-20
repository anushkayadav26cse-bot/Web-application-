/**
 * ReCraft Studio — Explainable Multi-Factor Upcycling Recommendation Engine
 *
 * Computes a transparent Match Score (0–100%) using five tunable criteria:
 *   1. Material Overlap & Alias Similarity (default weight: 45%)
 *   2. Tool Readiness Compatibility        (default weight: 15%)
 *   3. Skill Level Fit                     (default weight: 15%)
 *   4. Time Budget Fit                     (default weight: 15%)
 *   5. Eco-Impact Bonus (CO₂ & Waste)      (default weight: 10%)
 *
 * Plus a Natural-Language Material Parser (with synonym mapping & fuzzy fallback)
 * and a Procedural Idea Combiner for novel user combinations.
 */

window.UPCYCLE_MODEL = (() => {
  const { MATERIALS, TOOL_TIERS, SKILL_LEVELS, TIME_BUCKETS, COMBO_BLUEPRINTS } = window.UPCYCLE_DATA;

  const DEFAULT_WEIGHTS = {
    material: 45,
    tools: 15,
    skill: 15,
    time: 15,
    eco: 10,
  };

  function getToolLevel(id) {
    const found = TOOL_TIERS.find((t) => t.id === id);
    return found ? found.level : 1;
  }

  function getSkillLevel(id) {
    const found = SKILL_LEVELS.find((s) => s.id === id);
    return found ? found.level : 1;
  }

  function getTimeMax(id) {
    if (!id || id === "any") return 9999;
    const found = TIME_BUCKETS.find((t) => t.id === id);
    return found ? found.maxMin : 9999;
  }

  /**
   * Parse freeform user text (e.g., "old jeans, pasta jars, broken mug") into
   * canonical material IDs + unmatched custom terms.
   */
  function parseMaterialQuery(rawText) {
    if (!rawText || !rawText.trim()) {
      return { matchedIds: [], customTerms: [] };
    }

    const parts = rawText
      .split(/[,;&+\n/]+|\band\b/gi)
      .map((s) => s.trim().toLowerCase())
      .filter(Boolean);

    const matchedIds = new Set();
    const customTerms = [];

    for (const phrase of parts) {
      let bestMatch = null;
      let bestScore = 0;

      for (const mat of MATERIALS) {
        const candidates = [mat.label.toLowerCase(), mat.id.replace("_", " "), ...mat.aliases];
        for (const c of candidates) {
          if (phrase === c) {
            bestMatch = mat.id;
            bestScore = 100;
            break;
          }
          if (phrase.includes(c) || c.includes(phrase)) {
            const overlap = Math.min(phrase.length, c.length) / Math.max(phrase.length, c.length);
            const score = 50 + overlap * 45;
            if (score > bestScore && overlap >= 0.35) {
              bestScore = score;
              bestMatch = mat.id;
            }
          }
        }
        if (bestScore === 100) break;
      }

      if (bestMatch) {
        matchedIds.add(bestMatch);
      } else {
        customTerms.push(phrase);
      }
    }

    return {
      matchedIds: Array.from(matchedIds),
      customTerms,
    };
  }

  /**
   * Compute normalized weights summing strictly to 1.0
   */
  function normalizeWeights(weights) {
    const w = { ...DEFAULT_WEIGHTS, ...weights };
    const total = Math.max(1, w.material + w.tools + w.skill + w.time + w.eco);
    return {
      material: w.material / total,
      tools: w.tools / total,
      skill: w.skill / total,
      time: w.time / total,
      eco: w.eco / total,
    };
  }

  /**
   * Score a single project against user constraints.
   * Returns total score (0–100), component scores (0–1), and human-readable reasons.
   */
  function scoreProject(project, userInput, rawWeights = DEFAULT_WEIGHTS) {
    const nw = normalizeWeights(rawWeights);
    const selected = userInput.materials || [];
    const customTerms = userInput.customTerms || [];
    const totalUserItems = selected.length + customTerms.length;

    // 1. Material Similarity Score
    let materialScore = 0.72; // neutral baseline when browsing without selecting items
    const matchedMaterials = [];
    const missingMaterials = [];
    const relatedMatches = [];

    if (totalUserItems > 0) {
      const projMats = project.materials || [];
      projMats.forEach((pm) => {
        if (selected.includes(pm)) {
          matchedMaterials.push(pm);
        } else {
          missingMaterials.push(pm);
        }
      });

      // Check group-level affinity (e.g., sweater ~ denim both Textile)
      const selectedGroups = new Set(
        selected.map((id) => MATERIALS.find((m) => m.id === id)?.group).filter(Boolean)
      );
      missingMaterials.forEach((mm) => {
        const g = MATERIALS.find((m) => m.id === mm)?.group;
        if (g && selectedGroups.has(g)) {
          relatedMatches.push(mm);
        }
      });

      // Coverage of project requirements (recall from project perspective)
      const projCoverage =
        projMats.length > 0
          ? (matchedMaterials.length + relatedMatches.length * 0.35) / projMats.length
          : 0;

      // Precision against what user explicitly asked to use up
      const userCoverage =
        selected.length > 0 ? matchedMaterials.length / selected.length : 0;

      // Keyword hit against custom freeform terms inside title/summary/extras
      let customBoost = 0;
      if (customTerms.length > 0) {
        const haystack = `${project.title} ${project.summary} ${(project.extras || []).join(" ")}`.toLowerCase();
        const hits = customTerms.filter((t) => haystack.includes(t)).length;
        customBoost = (hits / customTerms.length) * 0.85;
      }

      materialScore = Math.min(
        1,
        projCoverage * 0.58 + userCoverage * 0.42 + customBoost * (selected.length === 0 ? 1 : 0.25)
      );

      // Slight reward for exact 100% readiness (you have EVERY primary material)
      if (matchedMaterials.length === projMats.length && projMats.length > 0) {
        materialScore = Math.min(1, materialScore + 0.1);
      }
    }

    // 2. Tool Readiness Score
    let toolScore = 1;
    if (userInput.tools && userInput.tools !== "any") {
      const userToolLv = getToolLevel(userInput.tools);
      const projToolLv = getToolLevel(project.tools);
      const diff = projToolLv - userToolLv;
      if (diff <= 0) toolScore = 1;
      else if (diff === 1) toolScore = 0.42;
      else toolScore = 0.12;
    }

    // 3. Skill Level Fit Score
    let skillScore = 1;
    if (userInput.skill && userInput.skill !== "any") {
      const userSkillLv = getSkillLevel(userInput.skill);
      const projSkillLv = getSkillLevel(project.skill);
      const diff = projSkillLv - userSkillLv;
      if (diff === 0) skillScore = 1;
      else if (diff < 0) skillScore = 0.88; // easier than max skill — still great
      else if (diff === 1) skillScore = 0.45; // mild stretch project
      else skillScore = 0.15;
    }

    // 4. Time Budget Fit Score
    let timeScore = 1;
    if (userInput.time && userInput.time !== "any") {
      const maxMin = getTimeMax(userInput.time);
      if (project.timeMin <= maxMin) {
        // Closer utilization inside bucket slightly feels more rewarding
        timeScore = 1;
      } else {
        const overRatio = (project.timeMin - maxMin) / Math.max(30, maxMin);
        timeScore = Math.max(0.15, 0.85 - overRatio * 0.75);
      }
    }

    // 5. Eco-Impact Score (normalized against max catalog CO2 ~16kg & waste ~9kg)
    const co2Norm = Math.min(1, (project.co2Kg || 1) / 10);
    const wasteNorm = Math.min(1, (project.wasteKg || 0.3) / 5);
    const ecoScore = Math.min(1, 0.25 + co2Norm * 0.45 + wasteNorm * 0.3);

    // Weighted total
    const rawTotal =
      materialScore * nw.material +
      toolScore * nw.tools +
      skillScore * nw.skill +
      timeScore * nw.time +
      ecoScore * nw.eco;

    // Build explainable reasons
    const reasons = [];
    if (matchedMaterials.length > 0) {
      const names = matchedMaterials
        .map((id) => MATERIALS.find((m) => m.id === id)?.label || id)
        .join(", ");
      reasons.push(`Uses ${names}`);
    } else if (relatedMatches.length > 0) {
      reasons.push("Same material family");
    } else if (totalUserItems > 0) {
      reasons.push("Alternative material inspiration");
    }

    if (toolScore === 1 && userInput.tools !== "any") {
      reasons.push("Matches your tools");
    } else if (toolScore < 0.6) {
      reasons.push("Needs extra tools");
    }

    if (timeScore === 1 && userInput.time !== "any") {
      reasons.push(`Fits ~${project.timeMin}m`);
    }

    if (project.co2Kg >= 4.0) {
      reasons.push("High CO₂ impact");
    }

    return {
      score: Math.round(rawTotal * 100),
      breakdown: {
        material: Math.round(materialScore * 100),
        tools: Math.round(toolScore * 100),
        skill: Math.round(skillScore * 100),
        time: Math.round(timeScore * 100),
        eco: Math.round(ecoScore * 100),
      },
      matchedMaterials,
      missingMaterials,
      relatedMatches,
      reasons,
    };
  }

  /**
   * Rank the entire catalog for the current user input.
   */
  function recommend(projects, userInput, weights = DEFAULT_WEIGHTS) {
    const filtered = projects.filter((p) => {
      if (userInput.category && userInput.category !== "all" && p.category !== userInput.category) {
        return false;
      }
      return true;
    });

    const scored = filtered.map((project) => ({
      project,
      match: scoreProject(project, userInput, weights),
    }));

    const sortBy = userInput.sortBy || "match";
    scored.sort((a, b) => {
      if (sortBy === "time") return a.project.timeMin - b.project.timeMin;
      if (sortBy === "eco") return b.project.co2Kg - a.project.co2Kg;
      if (sortBy === "savings") return b.project.savedUsd - a.project.savedUsd;
      // Default: model match score, tie-break by CO2 saved
      if (b.match.score !== a.match.score) return b.match.score - a.match.score;
      return b.project.co2Kg - a.project.co2Kg;
    });

    return scored;
  }

  /**
   * Procedural Idea Combiner: synthesizes a bespoke project blueprint when the user
   * combines custom items or wants a fresh wild-card concept.
   */
  function synthesizeIdea(rawItems, seedOffset = 0) {
    const cleanItems = rawItems
      .map((item) => item.trim())
      .filter(Boolean)
      .slice(0, 3);

    const displayItems =
      cleanItems.length > 0
        ? cleanItems.map((s) => s.charAt(0).toUpperCase() + s.slice(1))
        : ["Glass Jar", "Fabric Scrap"];

    const hash =
      displayItems.join("").split("").reduce((acc, ch) => acc + ch.charCodeAt(0), 0) + seedOffset;
    const blueprint = COMBO_BLUEPRINTS[hash % COMBO_BLUEPRINTS.length];

    return {
      id: `synth-${Date.now()}-${seedOffset}`,
      isSynthesized: true,
      title: blueprint.titlePattern(displayItems[0], displayItems[1]),
      category: blueprint.category,
      materials: [],
      customMaterialLabels: displayItems,
      extras: ["strong craft adhesive or twine", "matte chalk paint (optional)", "sandpaper / cloth"],
      skill: blueprint.skill,
      timeMin: blueprint.timeMin,
      tools: blueprint.tools,
      wasteKg: Number((blueprint.wasteKg + (displayItems.length - 1) * 0.15).toFixed(2)),
      co2Kg: Number((blueprint.co2Kg + (displayItems.length - 1) * 0.35).toFixed(2)),
      savedUsd: blueprint.savedUsd + (displayItems.length - 1) * 6,
      illustration: blueprint.illustration,
      palette: blueprint.palette,
      summary: blueprint.summary(displayItems),
      beforeAfter: `${displayItems.join(" + ")} → bespoke cohesive home studio piece.`,
      safetyTip: "Test adhesives on an inconspicuous edge first, and smooth sharp seams before handling.",
      steps: blueprint.steps(displayItems),
    };
  }

  return {
    DEFAULT_WEIGHTS,
    normalizeWeights,
    parseMaterialQuery,
    scoreProject,
    recommend,
    synthesizeIdea,
  };
})();
