/**
 * ReCraft Studio — Bespoke Inline SVG Illustrations
 * Crisp, warm, editorial illustrations for the hero showcase and every project card.
 * Zero external image dependencies — works 100% offline.
 */

window.UPCYCLE_ART = (() => {
  function heroSvg() {
    return `
    <svg viewBox="0 0 460 360" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="460" height="360" rx="24" fill="#EFEAE0"/>
      <!-- Soft organic backdrop shapes -->
      <circle cx="356" cy="92" r="88" fill="#E3D7C3"/>
      <ellipse cx="122" cy="280" rx="115" ry="62" fill="#DCE5DC"/>
      <!-- Wooden shelf -->
      <rect x="44" y="274" width="372" height="16" rx="8" fill="#B68A5C"/>
      <rect x="44" y="284" width="372" height="6" rx="3" fill="#9A7045"/>

      <!-- Glass Jar Lantern (Left) -->
      <g transform="translate(86, 134)">
        <path d="M18 16H74V26C82 32 86 42 86 56V122C86 132 78 140 68 140H24C14 140 6 132 6 122V56C6 42 10 32 18 26V16Z" fill="#FFFDF8" fill-opacity="0.88" stroke="#244234" stroke-width="2.5"/>
        <rect x="16" y="8" width="60" height="12" rx="4" fill="#D59B43" stroke="#244234" stroke-width="2"/>
        <path d="M18 32H74" stroke="#8C6239" stroke-width="3" stroke-dasharray="4 3"/>
        <circle cx="46" cy="96" r="24" fill="#F8DC91" fill-opacity="0.65"/>
        <path d="M46 72C53 81 55 88 46 98C37 88 39 81 46 72Z" fill="#D59B43"/>
        <path d="M46 80C49 85 50 89 46 94C42 89 43 85 46 80Z" fill="#FFF8DD"/>
        <ellipse cx="32" cy="56" rx="5" ry="18" fill="#FFFFFF" fill-opacity="0.7"/>
      </g>

      <!-- Center Tin Can Herb Planter -->
      <g transform="translate(188, 120)">
        <!-- Herbs -->
        <path d="M42 74C22 50 16 26 24 14C34 22 46 42 44 74Z" fill="#467054"/>
        <path d="M44 74C42 42 52 16 64 8C68 24 62 48 48 74Z" fill="#6F9A71"/>
        <path d="M44 74C60 54 78 40 90 38C82 54 66 68 48 74Z" fill="#244234"/>
        <path d="M42 74C24 64 10 52 4 44C16 48 30 58 42 74Z" fill="#7FA07A"/>
        <!-- Can body -->
        <rect x="6" y="72" width="76" height="82" rx="8" fill="#C65F3E" stroke="#244234" stroke-width="2.5"/>
        <line x1="6" y1="90" x2="82" y2="90" stroke="#9F482D" stroke-width="2"/>
        <line x1="6" y1="136" x2="82" y2="136" stroke="#9F482D" stroke-width="2"/>
        <rect x="20" y="102" width="48" height="24" rx="4" fill="#F7F4EE"/>
        <line x1="28" y1="111" x2="60" y2="111" stroke="#244234" stroke-width="2" stroke-linecap="round"/>
        <line x1="34" y1="118" x2="54" y2="118" stroke="#847E73" stroke-width="1.6" stroke-linecap="round"/>
      </g>

      <!-- Denim Tote Bag (Right) -->
      <g transform="translate(296, 102)">
        <path d="M24 68C24 28 74 28 74 68" stroke="#8C5A34" stroke-width="7" stroke-linecap="round"/>
        <path d="M12 68H86L94 166C94 170 90 172 86 172H12C8 172 4 170 4 166L12 68Z" fill="#3B5D7A" stroke="#201E1A" stroke-width="2.4"/>
        <!-- Patchwork pocket -->
        <path d="M28 98H70V132L49 144L28 132V98Z" fill="#4E7394" stroke="#E8DFCF" stroke-width="1.6" stroke-dasharray="3 2.5"/>
        <path d="M14 78H84" stroke="#D59B43" stroke-width="1.6" stroke-dasharray="4 3"/>
        <circle cx="24" cy="70" r="3" fill="#D59B43"/>
        <circle cx="74" cy="70" r="3" fill="#D59B43"/>
      </g>

      <!-- Floating eco sparkle & craft badges -->
      <g transform="translate(76, 62)">
        <circle cx="24" cy="24" r="24" fill="#244234"/>
        <path d="M24 12L27.2 20.8L36 24L27.2 27.2L24 36L20.8 27.2L12 24L20.8 20.8L24 12Z" fill="#F2D492"/>
      </g>
      <circle cx="386" cy="64" r="8" fill="#C65F3E"/>
      <circle cx="364" cy="48" r="4" fill="#244234"/>
    </svg>`;
  }

  function cardSvg(type, palette = ["#244234", "#C65F3E", "#EFEAE0"]) {
    const [p1, p2, p3] = palette;
    const bg = p3 || "#F3EDE0";

    const scenes = {
      lantern: `
        <circle cx="220" cy="84" r="56" fill="${p1}" fill-opacity="0.18"/>
        <circle cx="160" cy="112" r="28" fill="#FFF3C4" fill-opacity="0.8"/>
        <rect x="130" y="54" width="60" height="96" rx="14" fill="#FFFDF8" fill-opacity="0.92" stroke="${p2}" stroke-width="3"/>
        <rect x="140" y="42" width="40" height="14" rx="4" fill="${p1}" stroke="${p2}" stroke-width="2.5"/>
        <path d="M130 68H190M130 76H190" stroke="#9C7A54" stroke-width="2.5"/>
        <path d="M160 88C168 100 170 112 160 122C150 112 152 100 160 88Z" fill="${p1}"/>
        <path d="M160 99C164 106 165 112 160 117C155 112 156 106 160 99Z" fill="#FFF9DE"/>
        <circle cx="100" cy="128" r="18" fill="${p2}" fill-opacity="0.14"/>
      `,
      herb_wall: `
        <rect x="44" y="34" width="232" height="118" rx="10" fill="#D5B68F" stroke="${p1}" stroke-width="2.4"/>
        <line x1="44" y1="74" x2="276" y2="74" stroke="#B69369" stroke-width="2"/>
        <line x1="44" y1="112" x2="276" y2="112" stroke="#B69369" stroke-width="2"/>
        ${[86, 160, 234]
          .map(
            (x, i) => `
          <g transform="translate(${x - 24}, 58)">
            <path d="M24 26C10 10 12 -2 24 0C36 -2 38 10 24 26Z" fill="${i === 1 ? p2 : p1}"/>
            <path d="M24 26C6 20 0 10 8 6C16 6 22 14 24 26Z" fill="#5D875E"/>
            <path d="M24 26C42 20 48 10 40 6C32 6 26 14 24 26Z" fill="#355E47"/>
            <rect x="2" y="24" width="44" height="52" rx="6" fill="${i === 2 ? p3 : "#FFFDF8"}" stroke="${p1}" stroke-width="2.2"/>
            <rect x="8" y="42" width="32" height="14" rx="3" fill="${p1}"/>
          </g>`
          )
          .join("")}
      `,
      tote: `
        <circle cx="96" cy="58" r="40" fill="${p2}" fill-opacity="0.16"/>
        <path d="M126 70C126 24 194 24 194 70" stroke="${p2}" stroke-width="8" stroke-linecap="round"/>
        <path d="M108 68H212L222 162H98L108 68Z" fill="${p1}" stroke="#201E1A" stroke-width="2.5"/>
        <path d="M132 94H188V130L160 144L132 130V94Z" fill="#4D7394" stroke="#F4ECE0" stroke-width="1.8" stroke-dasharray="4 3"/>
        <line x1="112" y1="80" x2="208" y2="80" stroke="#D59B43" stroke-width="2" stroke-dasharray="5 3"/>
      `,
      plant_hanger: `
        <line x1="160" y1="6" x2="160" y2="30" stroke="${p2}" stroke-width="3"/>
        <path d="M160 30L122 106M160 30L198 106M160 30L142 110M160 30L178 110" stroke="#E4DFD3" stroke-width="3.2"/>
        <path d="M122 106L160 148L198 106" stroke="#E4DFD3" stroke-width="3.2"/>
        <path d="M128 104H192L184 146C184 150 179 154 174 154H146C141 154 136 150 136 146L128 104Z" fill="#C65F3E" stroke="#244234" stroke-width="2.2"/>
        <path d="M160 104C138 90 124 72 132 60C144 66 154 82 160 104Z" fill="${p1}"/>
        <path d="M160 104C182 90 198 70 188 56C174 64 166 82 160 104Z" fill="#3B644D"/>
        <path d="M160 104C152 80 156 54 166 44C172 60 170 84 160 104Z" fill="#7FA07A"/>
        <path d="M128 104L146 148M192 104L174 148M146 104L160 152M174 104L160 152" stroke="#F7F4EE" stroke-width="2.5"/>
      `,
      arch_shelf: `
        <path d="M84 164V88C84 46 118 24 160 24C202 24 236 46 236 88V164H84Z" fill="${p1}" stroke="#201E1A" stroke-width="2.4"/>
        <path d="M104 164V94C104 62 128 46 160 46C192 46 216 62 216 94V164" fill="${p3}"/>
        <rect x="94" y="102" width="132" height="10" rx="4" fill="${p2}"/>
        <rect x="116" y="72" width="18" height="30" rx="4" fill="${p1}" fill-opacity="0.8"/>
        <circle cx="176" cy="84" r="16" fill="#D59B43"/>
        <rect x="122" y="128" width="76" height="36" rx="6" fill="${p2}" fill-opacity="0.25"/>
      `,
      cork_board: `
        <g transform="translate(80, 26)">
          ${[
            [52, 22], [96, 22],
            [30, 60], [74, 60], [118, 60],
            [52, 98], [96, 98],
          ]
            .map(
              ([cx, cy], i) =>
                `<polygon points="${cx},${cy - 20} ${cx + 18},${cy - 10} ${cx + 18},${cy + 10} ${cx},${cy + 20} ${cx - 18},${cy + 10} ${cx - 18},${cy - 10}" fill="${
                  i % 2 === 0 ? p1 : "#CFA273"
                }" stroke="${p2}" stroke-width="2.2"/>
                <circle cx="${cx}" cy="${cy}" r="3.5" fill="#6D4C3D" fill-opacity="0.4"/>`
            )
            .join("")}
        </g>
      `,
      bottle_planter: `
        <rect x="120" y="96" width="80" height="68" rx="14" fill="#DCECE8" stroke="${p1}" stroke-width="2.4"/>
        <rect x="123" y="126" width="74" height="35" rx="10" fill="#7AB3B0" fill-opacity="0.65"/>
        <path d="M120 56H200L178 106H142L120 56Z" fill="#FFFDF8" fill-opacity="0.88" stroke="${p1}" stroke-width="2.4"/>
        <rect x="155" y="106" width="10" height="44" rx="5" fill="#E8DFCF" stroke="#9A8F7D"/>
        <path d="M160 56C142 42 138 24 148 16C158 24 162 40 160 56Z" fill="${p2}"/>
        <path d="M160 56C178 44 184 26 176 18C164 26 160 42 160 56Z" fill="#244234"/>
      `,
      mosaic: `
        <rect x="66" y="34" width="188" height="122" rx="16" fill="#B68A5C" stroke="#244234" stroke-width="2.5"/>
        <rect x="80" y="48" width="160" height="94" rx="8" fill="#F2EDE0"/>
        <polygon points="88,56 128,56 116,92 88,88" fill="${p1}"/>
        <polygon points="134,56 180,56 166,86 124,84" fill="${p2}"/>
        <polygon points="186,56 232,56 232,94 176,88" fill="#D59B43"/>
        <polygon points="88,96 128,100 118,134 88,134" fill="#436A7F"/>
        <polygon points="136,92 182,96 174,134 126,134" fill="${p1}" fill-opacity="0.8"/>
        <polygon points="188,100 232,102 232,134 182,134" fill="${p2}" fill-opacity="0.85"/>
      `,
      bench: `
        <rect x="44" y="138" width="232" height="10" rx="5" fill="#D8CEBC"/>
        <rect x="64" y="88" width="192" height="16" rx="4" fill="${p1}" stroke="#201E1A" stroke-width="2"/>
        <rect x="64" y="108" width="192" height="6" rx="3" fill="${p2}"/>
        <rect x="78" y="104" width="16" height="44" rx="3" fill="${p2}" stroke="#201E1A" stroke-width="2"/>
        <rect x="226" y="104" width="16" height="44" rx="3" fill="${p2}" stroke="#201E1A" stroke-width="2"/>
        <rect x="94" y="128" width="132" height="8" rx="3" fill="${p1}"/>
        <rect x="116" y="54" width="44" height="34" rx="6" fill="${p3}" stroke="#201E1A" stroke-width="2"/>
      `,
      seed_pods: `
        <g transform="translate(58, 56)">
          <rect x="0" y="34" width="204" height="64" rx="12" fill="${p1}" stroke="#201E1A" stroke-width="2.2"/>
          ${[34, 82, 130, 174]
            .map(
              (cx, i) => `
            <ellipse cx="${cx}" cy="44" rx="19" ry="11" fill="#5D4632"/>
            <path d="M${cx} 42C${cx - 12} 22 ${cx - 8} 8 ${cx} 10C${cx + 8} 8 ${cx + 12} 22 ${cx} 42Z" fill="${i % 2 === 0 ? p2 : "#7FA07A"}"/>
            <circle cx="${cx + 10}" cy="24" r="3" fill="${p3}"/>`
            )
            .join("")}
        </g>
      `,
      pillow: `
        <rect x="78" y="32" width="164" height="126" rx="28" fill="${p1}" stroke="#201E1A" stroke-width="2.4"/>
        <path d="M108 32V158M136 32V158M164 32V158M192 32V158" stroke="${p2}" stroke-width="3.5" stroke-dasharray="10 7" stroke-opacity="0.7"/>
        <circle cx="136" cy="95" r="7" fill="${p3}" stroke="#201E1A" stroke-width="1.8"/>
        <circle cx="184" cy="95" r="7" fill="${p3}" stroke="#201E1A" stroke-width="1.8"/>
      `,
      constellation_can: `
        <rect x="0" y="0" width="320" height="200" fill="${p1}"/>
        <circle cx="70" cy="48" r="3" fill="#FCE5A2"/>
        <circle cx="250" cy="56" r="2.5" fill="#FCE5A2"/>
        <circle cx="268" cy="112" r="2" fill="#FCE5A2"/>
        <circle cx="52" cy="128" r="2.5" fill="#FCE5A2"/>
        <rect x="116" y="42" width="88" height="118" rx="10" fill="#3B4E62" stroke="#D59B43" stroke-width="2.5"/>
        <circle cx="144" cy="74" r="4" fill="#FFE8A3"/>
        <circle cx="176" cy="68" r="5" fill="#FFE8A3"/>
        <circle cx="160" cy="98" r="6" fill="#FFE8A3"/>
        <circle cx="138" cy="118" r="4" fill="#FFE8A3"/>
        <circle cx="182" cy="126" r="4.5" fill="#FFE8A3"/>
        <path d="M144 74L176 68L160 98L182 126M160 98L138 118" stroke="#FFE8A3" stroke-width="1.4" stroke-dasharray="2 3" stroke-opacity="0.7"/>
      `,
      wallet: `
        <rect x="66" y="48" width="188" height="106" rx="14" fill="${p1}" stroke="#191918" stroke-width="2.5"/>
        <path d="M66 96L154 78L254 114V140C254 148 248 154 240 154H80C72 154 66 148 66 140V96Z" fill="#3F3E3B"/>
        <path d="M76 99L154 83L244 116" stroke="${p2}" stroke-width="2.2" stroke-dasharray="6 4"/>
        <rect x="92" y="34" width="122" height="58" rx="8" fill="#F2EDE0" stroke="#244234" stroke-width="2"/>
        <rect x="106" y="46" width="36" height="10" rx="3" fill="${p2}"/>
      `,
      coasters: `
        <circle cx="122" cy="106" r="54" fill="${p3}" stroke="#6D4C3D" stroke-width="2.5"/>
        <circle cx="198" cy="90" r="54" fill="#E8DFCF" stroke="#6D4C3D" stroke-width="2.5"/>
        <polygon points="198,46 232,74 198,90" fill="#70B4C2"/>
        <polygon points="198,90 232,74 236,118" fill="#D5A6D1"/>
        <polygon points="198,90 236,118 188,136" fill="#F4D37E"/>
        <polygon points="198,90 188,136 154,104" fill="#7CC0A0"/>
        <polygon points="198,90 154,104 170,56" fill="#6398C4"/>
      `,
      basket: `
        <path d="M78 72H242L224 156C222 164 214 168 206 168H114C106 168 98 164 96 156L78 72Z" fill="${p2}" stroke="${p1}" stroke-width="2.4"/>
        <path d="M84 92H236M88 114H232M92 136H228" stroke="${p1}" stroke-width="3" stroke-dasharray="14 6"/>
        <path d="M112 72L122 168M160 72V168M208 72L198 168" stroke="${p1}" stroke-width="2" stroke-opacity="0.5"/>
        <ellipse cx="160" cy="72" rx="82" ry="12" fill="${p3}" stroke="${p1}" stroke-width="2.4"/>
      `,
      terrarium: `
        <line x1="160" y1="8" x2="160" y2="44" stroke="#B68A5C" stroke-width="2.5"/>
        <rect x="144" y="42" width="32" height="22" rx="4" fill="#A8885C" stroke="#201E1A" stroke-width="2"/>
        <circle cx="160" cy="112" r="56" fill="#FFFDF8" fill-opacity="0.88" stroke="${p1}" stroke-width="2.4"/>
        <path d="M112 134C132 146 188 146 208 134C198 158 178 168 160 168C142 168 122 158 112 134Z" fill="#D4C29E"/>
        <ellipse cx="160" cy="134" rx="48" ry="10" fill="${p1}"/>
        <path d="M160 132C140 112 138 92 148 86C156 96 160 112 160 132Z" fill="#5D8F74"/>
        <path d="M160 132C178 112 184 94 176 86C166 96 162 114 160 132Z" fill="#355F4D"/>
      `,
      belt_shelf: `
        <rect x="44" y="114" width="232" height="16" rx="4" fill="${p2}" stroke="#201E1A" stroke-width="2.2"/>
        <path d="M98 44V126C98 138 114 138 114 126V44" fill="none" stroke="${p1}" stroke-width="9" stroke-linecap="round"/>
        <path d="M206 44V126C206 138 222 138 222 126V44" fill="none" stroke="${p1}" stroke-width="9" stroke-linecap="round"/>
        <circle cx="106" cy="44" r="6" fill="#D59B43"/>
        <circle cx="214" cy="44" r="6" fill="#D59B43"/>
        <rect x="134" y="84" width="44" height="30" rx="4" fill="${p3}" stroke="#201E1A" stroke-width="2"/>
      `,
      charging_box: `
        <rect x="64" y="64" width="192" height="92" rx="10" fill="${p1}" stroke="#201E1A" stroke-width="2.4"/>
        <rect x="58" y="54" width="204" height="20" rx="6" fill="${p2}" stroke="#201E1A" stroke-width="2.2"/>
        <circle cx="118" cy="116" r="7" fill="${p3}" stroke="#201E1A" stroke-width="1.8"/>
        <circle cx="160" cy="116" r="7" fill="${p3}" stroke="#201E1A" stroke-width="1.8"/>
        <circle cx="202" cy="116" r="7" fill="${p3}" stroke="#201E1A" stroke-width="1.8"/>
        <path d="M118 116V166M160 116V166M202 116V166" stroke="${p3}" stroke-width="3.2" stroke-linecap="round"/>
      `,
      rug: `
        <ellipse cx="160" cy="102" rx="116" ry="62" fill="${p1}" stroke="#201E1A" stroke-width="2.4"/>
        <ellipse cx="160" cy="102" rx="94" ry="48" fill="none" stroke="${p3}" stroke-width="11" stroke-dasharray="18 6"/>
        <ellipse cx="160" cy="102" rx="68" ry="34" fill="${p2}"/>
        <ellipse cx="160" cy="102" rx="44" ry="20" fill="${p3}"/>
        <ellipse cx="160" cy="102" rx="22" ry="9" fill="${p1}"/>
      `,
      pantry_jars: `
        ${[78, 160, 242]
          .map(
            (cx, i) => `
          <g transform="translate(${cx - 30}, ${i === 1 ? 42 : 60})">
            <rect x="8" y="0" width="44" height="14" rx="4" fill="${p1}"/>
            <rect x="2" y="14" width="56" height="${i === 1 ? 106 : 88}" rx="12" fill="#FFFDF8" stroke="${p1}" stroke-width="2.2"/>
            <rect x="7" y="${i === 1 ? 52 : 44}" width="46" height="${i === 1 ? 62 : 52}" rx="6" fill="${i === 0 ? "#D8A86C" : i === 1 ? p2 : "#879E74"}" fill-opacity="0.72"/>
            <rect x="14" y="${i === 1 ? 56 : 46}" width="32" height="16" rx="3" fill="${p3}"/>
          </g>`
          )
          .join("")}
      `,
      coffee_table: `
        <rect x="64" y="64" width="192" height="82" rx="8" fill="${p1}" stroke="#201E1A" stroke-width="2.4"/>
        <rect x="76" y="76" width="76" height="58" rx="4" fill="${p3}" stroke="#201E1A" stroke-width="1.8"/>
        <rect x="168" y="76" width="76" height="58" rx="4" fill="${p3}" stroke="#201E1A" stroke-width="1.8"/>
        <circle cx="88" cy="158" r="10" fill="#201E1A"/>
        <circle cx="232" cy="158" r="10" fill="#201E1A"/>
        <path d="M160 64C146 46 146 32 160 32C174 32 174 46 160 64Z" fill="${p2}"/>
      `,
      pendant_lamp: `
        <line x1="160" y1="0" x2="160" y2="48" stroke="#201E1A" stroke-width="2.6"/>
        <path d="M116 96C124 58 196 58 204 96L222 128H98L116 96Z" fill="${p1}" fill-opacity="0.88" stroke="#201E1A" stroke-width="2.2"/>
        <ellipse cx="160" cy="128" rx="62" ry="12" fill="${p2}" fill-opacity="0.6" stroke="#201E1A" stroke-width="2"/>
        <circle cx="160" cy="116" r="22" fill="#FFF3B8" fill-opacity="0.85"/>
        <circle cx="132" cy="96" r="12" fill="${p3}" fill-opacity="0.5"/>
        <circle cx="184" cy="98" r="14" fill="${p2}" fill-opacity="0.55"/>
      `,
      draft_stopper: `
        <rect x="44" y="92" width="232" height="44" rx="22" fill="${p1}" stroke="#201E1A" stroke-width="2.4"/>
        <path d="M84 92V136M116 92V136M148 92V136M180 92V136M212 92V136" stroke="${p3}" stroke-width="4" stroke-opacity="0.5"/>
        <circle cx="44" cy="114" r="10" fill="${p3}"/>
        <circle cx="276" cy="114" r="10" fill="${p3}"/>
      `,
      teacup_garden: `
        <path d="M206 102C232 102 232 136 204 136" fill="none" stroke="${p2}" stroke-width="7" stroke-linecap="round"/>
        <path d="M110 92H210L198 148C194 156 184 162 174 162H146C136 162 126 156 122 148L110 92Z" fill="${p3}" stroke="${p2}" stroke-width="2.5"/>
        <ellipse cx="160" cy="92" rx="50" ry="11" fill="#6D5037"/>
        <circle cx="144" cy="74" r="18" fill="${p1}"/>
        <circle cx="176" cy="76" r="16" fill="#7FA07A"/>
        <circle cx="160" cy="60" r="15" fill="#3B644D"/>
      `,
    };

    const body = scenes[type] || scenes.arch_shelf;

    return `<svg viewBox="0 0 320 200" fill="none" xmlns="http://www.w3.org/2000/svg">
      <rect width="320" height="200" fill="${bg}"/>
      ${body}
    </svg>`;
  }

  return { heroSvg, cardSvg };
})();
