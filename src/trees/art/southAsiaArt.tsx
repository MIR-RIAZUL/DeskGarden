import { PalmFrond, SpeciesRoot, type SpeciesRenderProps } from "./botanicalShapes";

/**
 * Species-accurate botanical illustrations for all 16 Bangladesh & South Asia trees.
 * Coordinate space: 180 x 180, root collar anchored at (90, 154).
 */
export function renderSouthAsiaSpecies(
  speciesId: string,
  {
    trunkProgress = 1,
    canopyProgress = 1,
    bloomProgress = 1,
    silhouetteOnly = false,
    swayClass = "",
  }: SpeciesRenderProps
) {
  const trunkT = `translate(90, 154) scale(${0.45 + 0.55 * trunkProgress}, ${
    0.45 + 0.55 * trunkProgress
  }) translate(-90, -154)`;
  const canopyT = `translate(90, 96) scale(${0.3 + 0.7 * canopyProgress}) translate(-90, -96)`;

  switch (speciesId) {
    case "mango":
      return (
        <SpeciesRoot silhouetteOnly={silhouetteOnly}>
          <g transform={trunkT}>
            <path
              d="M84 154 C85 132 86 112 89 92 L95 94 C93 114 94 134 96 154 Z"
              fill="#695240"
              stroke="#3A2E26"
              strokeWidth="1.4"
            />
            <path d="M88 122 L62 104 L64 99 L89 115 Z" fill="#695240" stroke="#3A2E26" strokeWidth="1.3" />
            <path d="M93 112 L119 95 L117 90 L93 105 Z" fill="#695240" stroke="#3A2E26" strokeWidth="1.3" />
          </g>
          <g className={swayClass} opacity={canopyProgress} transform={canopyT}>
            <path d="M62 101 C46 95 34 103 28 114 C42 115 54 110 62 101 Z" fill="#2D5239" stroke="#3A2E26" strokeWidth="1.2" />
            <path d="M63 100 C54 83 40 77 29 82 C38 94 50 100 63 100 Z" fill="#4A734D" stroke="#3A2E26" strokeWidth="1.2" />
            <path d="M63 100 C61 84 68 72 78 65 C79 79 73 92 63 100 Z" fill="#AC6947" stroke="#3A2E26" strokeWidth="1.2" />
            <path d="M90 92 C78 76 74 58 80 43 C90 56 94 74 90 92 Z" fill="#355E40" stroke="#3A2E26" strokeWidth="1.2" />
            <path d="M91 92 C92 71 101 53 112 43 C112 61 104 79 91 92 Z" fill="#5B8057" stroke="#3A2E26" strokeWidth="1.2" />
            <path d="M93 93 C106 81 120 75 132 76 C123 89 109 95 93 93 Z" fill="#BA7650" stroke="#3A2E26" strokeWidth="1.2" />
            <path d="M118 93 C133 93 146 101 154 112 C139 112 126 105 118 93 Z" fill="#4A734D" stroke="#3A2E26" strokeWidth="1.2" />
            <path d="M118 93 C124 108 123 122 117 134 C111 120 112 105 118 93 Z" fill="#2D5239" stroke="#3A2E26" strokeWidth="1.2" />
            <path d="M90 92 C75 94 61 105 55 118 C69 114 82 104 90 92 Z" fill="#3E6845" stroke="#3A2E26" strokeWidth="1.2" />
          </g>
          {bloomProgress > 0.05 && (
            <g data-bloom="true" opacity={bloomProgress}>
              <path d="M56 105 C50 107 48 114 51 119 C54 123 59 122 61 117 C63 112 60 105 56 105 Z" fill="#D99B38" stroke="#3A2E26" strokeWidth="1.1" />
              <path d="M107 88 C101 90 99 97 102 102 C105 106 110 105 112 100 C114 95 111 88 107 88 Z" fill="#DEAA42" stroke="#3A2E26" strokeWidth="1.1" />
              <circle cx="96" cy="40" r="2" fill="#F2DEC0" stroke="#3A2E26" strokeWidth="0.7" />
              <circle cx="101" cy="43" r="1.8" fill="#E8C27A" stroke="#3A2E26" strokeWidth="0.7" />
            </g>
          )}
        </SpeciesRoot>
      );

    case "banana":
      return (
        <SpeciesRoot silhouetteOnly={silhouetteOnly}>
          {/* Overlapping green-tan pseudostem */}
          <g transform={trunkT}>
            <path
              d="M84 154 C84 128 85 104 87 82 L94 82 C95 104 96 128 97 154 Z"
              fill="#7D8A5A"
              stroke="#3A2E26"
              strokeWidth="1.4"
            />
            <path d="M87 128 L94 118 M86 112 L94 103" stroke="#4D5935" strokeWidth="1" />
          </g>
          {/* Large arching paddle blades with midribs & natural splits */}
          <g className={swayClass} opacity={canopyProgress} transform={canopyT}>
            <path
              d="M88 85 C68 62 40 58 22 72 C34 88 60 94 88 85 Z"
              fill="#4C7544"
              stroke="#3A2E26"
              strokeWidth="1.3"
            />
            <path d="M86 83 C66 69 44 68 25 73" stroke="#A8B574" strokeWidth="1.2" fill="none" />
            <path
              d="M90 82 C80 50 84 26 98 18 C107 34 102 60 90 82 Z"
              fill="#628C55"
              stroke="#3A2E26"
              strokeWidth="1.3"
            />
            <path d="M90 79 C88 53 91 34 97 22" stroke="#B7C485" strokeWidth="1.1" fill="none" />
            <path
              d="M92 85 C114 64 142 62 158 76 C144 92 118 95 92 85 Z"
              fill="#42693C"
              stroke="#3A2E26"
              strokeWidth="1.3"
            />
            <path d="M95 83 C116 71 138 71 154 76" stroke="#A8B574" strokeWidth="1.15" fill="none" />
            {/* Wind-split lower drooping blade */}
            <path
              d="M87 90 C65 88 45 99 36 116 C54 114 73 105 87 90 Z"
              fill="#3B5E37"
              stroke="#3A2E26"
              strokeWidth="1.2"
            />
          </g>
          {/* Pendulous maroon flower heart & banana hand */}
          {bloomProgress > 0.05 && (
            <g data-bloom="true" opacity={bloomProgress}>
              <path d="M94 84 C101 92 104 104 103 116" stroke="#5E4D36" strokeWidth="1.6" fill="none" />
              <path d="M98 96 C103 94 109 96 111 102 M99 101 C104 100 110 102 112 107" stroke="#C9AE48" strokeWidth="2.6" strokeLinecap="round" fill="none" />
              <path
                d="M103 114 C108 118 107 126 102 129 C98 125 99 118 103 114 Z"
                fill="#7C3B3B"
                stroke="#3A2E26"
                strokeWidth="1.15"
              />
            </g>
          )}
        </SpeciesRoot>
      );

    case "lemon":
      return (
        <SpeciesRoot silhouetteOnly={silhouetteOnly}>
          <g transform={trunkT}>
            <path d="M87 154 L88 116 L93 116 L94 154 Z" fill="#6A5A4B" stroke="#3A2E26" strokeWidth="1.35" />
            <path d="M89 128 L66 104 L69 101 L91 122 Z" fill="#6A5A4B" stroke="#3A2E26" strokeWidth="1.2" />
            <path d="M92 122 L114 100 L111 97 L90 116 Z" fill="#6A5A4B" stroke="#3A2E26" strokeWidth="1.2" />
          </g>
          <g className={swayClass} opacity={canopyProgress} transform={canopyT}>
            <path
              d="M54 114 C42 102 46 80 61 73 C67 56 89 48 106 58 C124 55 138 72 132 90 C140 104 128 122 108 120 C94 125 69 124 54 114 Z"
              fill="#39633B"
              stroke="#3A2E26"
              strokeWidth="1.3"
            />
            <path
              d="M66 98 C59 86 68 72 82 72 C90 64 107 68 110 82 C119 88 115 104 100 106 C85 110 71 106 66 98 Z"
              fill="#558052"
              stroke="#3A2E26"
              strokeWidth="1.15"
            />
          </g>
          {bloomProgress > 0.05 && (
            <g data-bloom="true" opacity={bloomProgress}>
              <ellipse cx="66" cy="96" rx="5" ry="6.5" fill="#DFB943" stroke="#3A2E26" strokeWidth="1.1" />
              <ellipse cx="114" cy="84" rx="5" ry="6.5" fill="#E6C452" stroke="#3A2E26" strokeWidth="1.1" />
              <ellipse cx="90" cy="108" rx="4.6" ry="6" fill="#DFB943" stroke="#3A2E26" strokeWidth="1.1" />
              <circle cx="80" cy="69" r="3.2" fill="#FCF9F2" stroke="#3A2E26" strokeWidth="0.8" />
              <circle cx="80" cy="69" r="1.1" fill="#D9A74A" />
              <circle cx="102" cy="66" r="3" fill="#FCF9F2" stroke="#3A2E26" strokeWidth="0.8" />
            </g>
          )}
        </SpeciesRoot>
      );

    case "guava":
      return (
        <SpeciesRoot silhouetteOnly={silhouetteOnly}>
          {/* Crooked multi-stemmed copper-tan peeling bark */}
          <g transform={trunkT}>
            <path
              d="M84 154 C82 135 80 122 72 106 L77 104 C85 119 88 134 90 154 Z"
              fill="#8F6E56"
              stroke="#3A2E26"
              strokeWidth="1.35"
            />
            <path
              d="M90 154 C92 136 98 119 109 102 L104 99 C93 116 87 132 86 154 Z"
              fill="#9E7C63"
              stroke="#3A2E26"
              strokeWidth="1.35"
            />
          </g>
          <g className={swayClass} opacity={canopyProgress} transform={canopyT}>
            <path
              d="M44 108 C35 94 46 74 64 72 C72 56 96 54 110 66 C128 65 142 82 134 99 C139 114 121 124 103 117 C86 122 57 120 44 108 Z"
              fill="#4D7349"
              stroke="#3A2E26"
              strokeWidth="1.3"
            />
            <path d="M58 84 L74 88 M104 78 L119 82" stroke="#8FAE7E" strokeWidth="1" strokeLinecap="round" />
          </g>
          {bloomProgress > 0.05 && (
            <g data-bloom="true" opacity={bloomProgress}>
              <circle cx="63" cy="96" r="5.5" fill="#A6B86E" stroke="#3A2E26" strokeWidth="1.1" />
              <circle cx="114" cy="92" r="5.8" fill="#B5C57B" stroke="#3A2E26" strokeWidth="1.1" />
              <circle cx="88" cy="81" r="3" fill="#FCF9F2" stroke="#3A2E26" strokeWidth="0.8" />
            </g>
          )}
        </SpeciesRoot>
      );

    case "papaya":
      return (
        <SpeciesRoot silhouetteOnly={silhouetteOnly}>
          {/* Tall straight pale ringed trunk */}
          <g transform={trunkT}>
            <path
              d="M84 154 C85 126 86 96 87 68 L93 68 C94 96 95 126 96 154 Z"
              fill="#9B8C78"
              stroke="#3A2E26"
              strokeWidth="1.4"
            />
            <path d="M86 136 H94 M86 120 H94 M87 104 H93 M87 88 H93" stroke="#6E6150" strokeWidth="1" />
          </g>
          {/* Long petioles + deeply 7-lobed palmate umbrella rosette */}
          <g className={swayClass} opacity={canopyProgress} transform={canopyT}>
            <path d="M88 70 L56 54 M90 66 L74 36 M91 66 L108 35 M92 70 L126 55" stroke="#6B7E52" strokeWidth="1.6" strokeLinecap="round" />
            <path d="M56 54 C42 46 32 52 30 62 C39 61 45 64 46 72 C52 66 56 61 56 54 Z" fill="#446B3E" stroke="#3A2E26" strokeWidth="1.2" />
            <path d="M74 36 C60 24 52 28 50 38 C59 38 66 41 69 47 C74 43 76 40 74 36 Z" fill="#5A834F" stroke="#3A2E26" strokeWidth="1.2" />
            <path d="M108 35 C120 23 130 27 132 37 C123 37 117 40 113 46 C109 42 107 39 108 35 Z" fill="#4E7846" stroke="#3A2E26" strokeWidth="1.2" />
            <path d="M126 55 C140 48 150 54 151 64 C142 63 137 66 135 73 C129 67 126 62 126 55 Z" fill="#446B3E" stroke="#3A2E26" strokeWidth="1.2" />
            <path d="M90 62 C82 40 88 22 95 19 C101 28 100 46 90 62 Z" fill="#638C57" stroke="#3A2E26" strokeWidth="1.2" />
          </g>
          {/* Amber-orange papayas hugging upper trunk */}
          {bloomProgress > 0.05 && (
            <g data-bloom="true" opacity={bloomProgress}>
              <ellipse cx="83" cy="79" rx="5.2" ry="7.2" fill="#D8833B" stroke="#3A2E26" strokeWidth="1.15" />
              <ellipse cx="97" cy="80" rx="5.2" ry="7.2" fill="#DF9146" stroke="#3A2E26" strokeWidth="1.15" />
              <ellipse cx="90" cy="87" rx="4.8" ry="6.6" fill="#C97332" stroke="#3A2E26" strokeWidth="1.1" />
            </g>
          )}
        </SpeciesRoot>
      );

    case "bamboo":
      return (
        <SpeciesRoot silhouetteOnly={silhouetteOnly}>
          {/* Clump of arching jointed culms */}
          <g transform={trunkT}>
            <path d="M80 154 C76 118 68 78 58 42" stroke="#7E9158" strokeWidth="4.2" strokeLinecap="round" fill="none" />
            <path d="M80 154 C76 118 68 78 58 42" stroke="#3A2E26" strokeWidth="1.1" strokeLinecap="round" fill="none" strokeDasharray="0 16 1 0" />
            <path d="M90 154 C90 112 91 70 94 28" stroke="#8BA062" strokeWidth="4.6" strokeLinecap="round" fill="none" />
            <path d="M100 154 C105 116 114 78 124 46" stroke="#71854D" strokeWidth="4" strokeLinecap="round" fill="none" />
            {/* Dark nodal rings */}
            <path d="M74 128 H81 M70 102 H77 M65 76 H71 M87 124 H94 M88 96 H95 M89 68 H96 M98 128 H105 M105 100 H112 M112 74 H119" stroke="#3A2E26" strokeWidth="1.3" strokeLinecap="round" />
          </g>
          {/* Cascading grass-lanceolate plumes */}
          <g className={swayClass} opacity={canopyProgress} transform={canopyT}>
            <path d="M62 56 C48 54 38 62 32 72 C44 68 54 62 62 56 Z" fill="#5C7D4C" stroke="#3A2E26" strokeWidth="1" />
            <path d="M66 76 C50 74 40 82 34 92 C46 88 57 82 66 76 Z" fill="#4B6B3E" stroke="#3A2E26" strokeWidth="1" />
            <path d="M94 34 C78 30 68 38 62 48 C74 44 85 38 94 34 Z" fill="#6D905A" stroke="#3A2E26" strokeWidth="1" />
            <path d="M94 48 C108 40 120 44 128 52 C116 54 104 51 94 48 Z" fill="#5C7D4C" stroke="#3A2E26" strokeWidth="1" />
            <path d="M118 62 C132 58 144 64 150 74 C138 72 128 68 118 62 Z" fill="#4B6B3E" stroke="#3A2E26" strokeWidth="1" />
            <path d="M108 88 C122 84 134 90 140 99 C128 97 118 93 108 88 Z" fill="#6D905A" stroke="#3A2E26" strokeWidth="1" />
          </g>
        </SpeciesRoot>
      );

    case "neem":
      return (
        <SpeciesRoot silhouetteOnly={silhouetteOnly}>
          <g transform={trunkT}>
            <path d="M84 154 C85 130 86 112 88 94 L94 94 C94 114 95 132 96 154 Z" fill="#5A4A3E" stroke="#3A2E26" strokeWidth="1.4" />
            <path d="M88 114 L60 94 L62 90 L89 107 Z" fill="#5A4A3E" stroke="#3A2E26" strokeWidth="1.2" />
            <path d="M92 110 L120 90 L118 86 L92 103 Z" fill="#5A4A3E" stroke="#3A2E26" strokeWidth="1.2" />
          </g>
          {/* Airy feathery pinnate canopy */}
          <g className={swayClass} opacity={canopyProgress} transform={canopyT}>
            <path d="M36 96 C28 80 42 62 60 62 C68 44 96 40 112 52 C132 48 148 66 140 85 C144 100 126 112 106 108 C88 114 50 112 36 96 Z" fill="#3E6844" stroke="#3A2E26" strokeWidth="1.25" />
            <path d="M52 84 C48 72 60 60 76 62 C86 52 106 55 112 68 C124 72 122 90 104 92 C88 96 60 94 52 84 Z" fill="#5D8760" stroke="#3A2E26" strokeWidth="1.1" />
          </g>
          {bloomProgress > 0.05 && (
            <g data-bloom="true" opacity={bloomProgress}>
              <circle cx="62" cy="74" r="2.2" fill="#F2EDE0" stroke="#3A2E26" strokeWidth="0.6" />
              <circle cx="67" cy="78" r="2" fill="#F2EDE0" stroke="#3A2E26" strokeWidth="0.6" />
              <circle cx="106" cy="64" r="2.2" fill="#F2EDE0" stroke="#3A2E26" strokeWidth="0.6" />
              <circle cx="112" cy="68" r="2" fill="#F2EDE0" stroke="#3A2E26" strokeWidth="0.6" />
              <ellipse cx="78" cy="96" rx="2.5" ry="3.5" fill="#B5BA64" stroke="#3A2E26" strokeWidth="0.8" />
            </g>
          )}
        </SpeciesRoot>
      );

    case "coconut_palm":
      return (
        <SpeciesRoot silhouetteOnly={silhouetteOnly}>
          {/* Slender gently curved ringed trunk */}
          <g transform={trunkT}>
            <path
              d="M84 154 C80 124 85 90 99 56 L105 58 C92 91 89 124 93 154 Z"
              fill="#827060"
              stroke="#3A2E26"
              strokeWidth="1.4"
            />
            <path d="M84 138 H91 M85 122 H92 M87 106 H94 M90 90 H97 M94 74 H100" stroke="#4D4035" strokeWidth="1" />
          </g>
          {/* Radial arching feather fronds */}
          <g className={swayClass} opacity={canopyProgress} transform={canopyT}>
            <PalmFrond x={102} y={56} angle={195} length={50} color="#436E41" />
            <PalmFrond x={102} y={56} angle={228} length={46} color="#588453" />
            <PalmFrond x={102} y={56} angle={-52} length={46} color="#4E7A4B" />
            <PalmFrond x={102} y={56} angle={-12} length={50} color="#3A6138" />
            <PalmFrond x={102} y={56} angle={155} length={40} color="#3A6138" />
          </g>
          {/* Cluster of coconuts tucked under crown */}
          {bloomProgress > 0.05 && (
            <g data-bloom="true" opacity={bloomProgress}>
              <circle cx="96" cy="62" r="4.8" fill="#8C9B4E" stroke="#3A2E26" strokeWidth="1.1" />
              <circle cx="105" cy="63" r="5" fill="#7D8C42" stroke="#3A2E26" strokeWidth="1.1" />
              <circle cx="100" cy="68" r="4.6" fill="#9E844A" stroke="#3A2E26" strokeWidth="1.1" />
            </g>
          )}
        </SpeciesRoot>
      );

    case "date_palm":
      return (
        <SpeciesRoot silhouetteOnly={silhouetteOnly}>
          {/* Upright coarse diamond-scarred trunk */}
          <g transform={trunkT}>
            <path d="M84 154 L86 58 L94 58 L96 154 Z" fill="#755F4C" stroke="#3A2E26" strokeWidth="1.4" />
            <path d="M86 142 L94 134 M86 128 L94 120 M86 114 L94 106 M86 100 L94 92 M86 86 L94 78" stroke="#47372B" strokeWidth="1.1" />
            <path d="M94 142 L86 134 M94 128 L86 120 M94 114 L86 106 M94 100 L86 92 M94 86 L86 78" stroke="#47372B" strokeWidth="1.1" />
          </g>
          {/* Stiff blue-sage spiky radial crown */}
          <g className={swayClass} opacity={canopyProgress} transform={canopyT}>
            <PalmFrond x={90} y={58} angle={188} length={46} color="#5C7866" leaflets={8} />
            <PalmFrond x={90} y={58} angle={220} length={44} color="#4A6454" leaflets={8} />
            <PalmFrond x={90} y={58} angle={262} length={38} color="#6D8A77" leaflets={7} />
            <PalmFrond x={90} y={58} angle={-42} length={44} color="#5C7866" leaflets={8} />
            <PalmFrond x={90} y={58} angle={-8} length={46} color="#4A6454" leaflets={8} />
          </g>
          {bloomProgress > 0.05 && (
            <g data-bloom="true" opacity={bloomProgress}>
              <path d="M84 62 Q77 75 79 86 M96 62 Q103 75 101 86" stroke="#8C6735" strokeWidth="1.2" fill="none" />
              <circle cx="79" cy="76" r="2.2" fill="#C98B3A" stroke="#3A2E26" strokeWidth="0.7" />
              <circle cx="79" cy="83" r="2.2" fill="#C98B3A" stroke="#3A2E26" strokeWidth="0.7" />
              <circle cx="101" cy="76" r="2.2" fill="#C98B3A" stroke="#3A2E26" strokeWidth="0.7" />
              <circle cx="101" cy="83" r="2.2" fill="#C98B3A" stroke="#3A2E26" strokeWidth="0.7" />
            </g>
          )}
        </SpeciesRoot>
      );

    case "jackfruit":
      return (
        <SpeciesRoot silhouetteOnly={silhouetteOnly}>
          <g transform={trunkT}>
            <path d="M82 154 C84 128 85 106 87 86 L94 86 C95 106 96 128 98 154 Z" fill="#5E4D40" stroke="#3A2E26" strokeWidth="1.45" />
            <path d="M87 104 L68 88 L71 84 L89 98 Z" fill="#5E4D40" stroke="#3A2E26" strokeWidth="1.25" />
            <path d="M93 102 L113 86 L110 82 L92 96 Z" fill="#5E4D40" stroke="#3A2E26" strokeWidth="1.25" />
          </g>
          <g className={swayClass} opacity={canopyProgress} transform={canopyT}>
            <path
              d="M44 96 C34 80 42 54 62 46 C72 28 106 28 118 46 C138 54 146 80 136 96 C126 112 54 112 44 96 Z"
              fill="#2A4D35"
              stroke="#3A2E26"
              strokeWidth="1.35"
            />
            <path
              d="M58 82 C54 68 68 50 88 50 C108 50 124 66 118 82 C110 96 66 96 58 82 Z"
              fill="#3F6B46"
              stroke="#3A2E26"
              strokeWidth="1.15"
            />
          </g>
          {/* Large cauliflorous jackfruits growing directly on trunk & lower boughs */}
          {bloomProgress > 0.05 && (
            <g data-bloom="true" opacity={bloomProgress}>
              <ellipse cx="83" cy="120" rx="6.2" ry="8.8" fill="#9AA84E" stroke="#3A2E26" strokeWidth="1.2" />
              <ellipse cx="98" cy="112" rx="5.8" ry="8.2" fill="#8C9A43" stroke="#3A2E26" strokeWidth="1.2" />
              <path d="M81 116 L85 116 M81 121 L85 121 M96 109 L100 109 M96 114 L100 114" stroke="#4D5926" strokeWidth="0.9" />
            </g>
          )}
        </SpeciesRoot>
      );

    case "kadam":
      return (
        <SpeciesRoot silhouetteOnly={silhouetteOnly}>
          {/* Straight trunk with symmetrical tiered horizontal limbs */}
          <g transform={trunkT}>
            <path d="M86 154 L88 46 L92 46 L94 154 Z" fill="#7B6D5E" stroke="#3A2E26" strokeWidth="1.4" />
            <path d="M88 102 H52 M92 102 H128 M88 76 H58 M92 76 H122 M89 54 H70 M91 54 H110" stroke="#7B6D5E" strokeWidth="2.4" strokeLinecap="round" />
          </g>
          <g className={swayClass} opacity={canopyProgress} transform={canopyT}>
            <ellipse cx="56" cy="96" rx="18" ry="8" fill="#38603C" stroke="#3A2E26" strokeWidth="1.2" />
            <ellipse cx="124" cy="96" rx="18" ry="8" fill="#38603C" stroke="#3A2E26" strokeWidth="1.2" />
            <ellipse cx="64" cy="72" rx="20" ry="9" fill="#467048" stroke="#3A2E26" strokeWidth="1.2" />
            <ellipse cx="116" cy="72" rx="20" ry="9" fill="#467048" stroke="#3A2E26" strokeWidth="1.2" />
            <ellipse cx="90" cy="48" rx="24" ry="11" fill="#527D52" stroke="#3A2E26" strokeWidth="1.2" />
          </g>
          {/* Spherical golden-orange pincushion Kadam flowers */}
          {bloomProgress > 0.05 && (
            <g data-bloom="true" opacity={bloomProgress}>
              <circle cx="52" cy="92" r="4.5" fill="#DE9B3A" stroke="#3A2E26" strokeWidth="0.9" />
              <circle cx="126" cy="92" r="4.5" fill="#DE9B3A" stroke="#3A2E26" strokeWidth="0.9" />
              <circle cx="64" cy="67" r="4.8" fill="#E6AC4E" stroke="#3A2E26" strokeWidth="0.9" />
              <circle cx="115" cy="67" r="4.8" fill="#E6AC4E" stroke="#3A2E26" strokeWidth="0.9" />
              <circle cx="90" cy="41" r="5" fill="#DE9B3A" stroke="#3A2E26" strokeWidth="0.9" />
            </g>
          )}
        </SpeciesRoot>
      );

    case "teak":
      return (
        <SpeciesRoot silhouetteOnly={silhouetteOnly}>
          <g transform={trunkT}>
            <path d="M84 154 L87 68 L93 68 L96 154 Z" fill="#786959" stroke="#3A2E26" strokeWidth="1.4" />
            <path d="M89 88 L66 72 M91 84 L114 68" stroke="#786959" strokeWidth="2.5" strokeLinecap="round" />
          </g>
          <g className={swayClass} opacity={canopyProgress} transform={canopyT}>
            <ellipse cx="64" cy="72" rx="19" ry="13" fill="#527044" stroke="#3A2E26" strokeWidth="1.25" />
            <ellipse cx="116" cy="68" rx="19" ry="13" fill="#46633B" stroke="#3A2E26" strokeWidth="1.25" />
            <ellipse cx="90" cy="54" rx="26" ry="18" fill="#638252" stroke="#3A2E26" strokeWidth="1.25" />
          </g>
          {bloomProgress > 0.05 && (
            <g data-bloom="true" opacity={bloomProgress}>
              <circle cx="82" cy="36" r="3" fill="#EAE0C8" stroke="#3A2E26" strokeWidth="0.8" />
              <circle cx="90" cy="32" r="3.4" fill="#F2E9D2" stroke="#3A2E26" strokeWidth="0.8" />
              <circle cx="98" cy="36" r="3" fill="#EAE0C8" stroke="#3A2E26" strokeWidth="0.8" />
            </g>
          )}
        </SpeciesRoot>
      );

    case "mahogany":
      return (
        <SpeciesRoot silhouetteOnly={silhouetteOnly}>
          <g transform={trunkT}>
            <path d="M83 154 C85 130 86 110 87 90 L93 90 C94 110 95 130 97 154 Z" fill="#6E4636" stroke="#3A2E26" strokeWidth="1.4" />
            <path d="M88 106 L67 88 M92 104 L113 86" stroke="#6E4636" strokeWidth="2.6" strokeLinecap="round" />
          </g>
          <g className={swayClass} opacity={canopyProgress} transform={canopyT}>
            <path
              d="M46 92 C38 72 48 48 68 40 C78 24 102 24 112 40 C132 48 142 72 134 92 C122 108 58 108 46 92 Z"
              fill="#2F5438"
              stroke="#3A2E26"
              strokeWidth="1.3"
            />
            <path
              d="M64 78 C60 64 72 48 90 48 C108 48 120 64 116 78 C108 90 72 90 64 78 Z"
              fill="#466F49"
              stroke="#3A2E26"
              strokeWidth="1.15"
            />
            <circle cx="62" cy="58" r="7" fill="#A66343" fillOpacity="0.85" stroke="#3A2E26" strokeWidth="0.9" />
            <circle cx="118" cy="60" r="6.5" fill="#A66343" fillOpacity="0.85" stroke="#3A2E26" strokeWidth="0.9" />
          </g>
          {bloomProgress > 0.05 && (
            <g data-bloom="true" opacity={bloomProgress}>
              <ellipse cx="78" cy="88" rx="3.5" ry="5.5" fill="#7A513B" stroke="#3A2E26" strokeWidth="1" />
              <ellipse cx="104" cy="86" rx="3.5" ry="5.5" fill="#7A513B" stroke="#3A2E26" strokeWidth="1" />
            </g>
          )}
        </SpeciesRoot>
      );

    case "shimul":
      return (
        <SpeciesRoot silhouetteOnly={silhouetteOnly}>
          {/* Tall buttressed ash trunk with whorled horizontal arms */}
          <g transform={trunkT}>
            <path
              d="M78 154 C84 138 86 112 87 64 L93 64 C94 112 96 138 102 154 Z"
              fill="#837568"
              stroke="#3A2E26"
              strokeWidth="1.4"
            />
            <path d="M88 94 H48 M92 94 H132 M88 74 H56 M92 74 H124" stroke="#837568" strokeWidth="2.8" strokeLinecap="round" />
          </g>
          <g className={swayClass} opacity={canopyProgress} transform={canopyT}>
            <ellipse cx="52" cy="90" rx="14" ry="7" fill="#4E6E46" stroke="#3A2E26" strokeWidth="1.1" />
            <ellipse cx="128" cy="90" rx="14" ry="7" fill="#4E6E46" stroke="#3A2E26" strokeWidth="1.1" />
            <ellipse cx="62" cy="70" rx="15" ry="8" fill="#5D8053" stroke="#3A2E26" strokeWidth="1.1" />
            <ellipse cx="118" cy="70" rx="15" ry="8" fill="#5D8053" stroke="#3A2E26" strokeWidth="1.1" />
            <ellipse cx="90" cy="54" rx="18" ry="10" fill="#4E6E46" stroke="#3A2E26" strokeWidth="1.1" />
          </g>
          {/* Large cup-shaped crimson-vermilion blossoms */}
          {bloomProgress > 0.05 && (
            <g data-bloom="true" opacity={bloomProgress}>
              {[
                [48, 86],
                [66, 86],
                [128, 86],
                [56, 66],
                [122, 66],
                [84, 48],
                [98, 49],
              ].map(([cx, cy], idx) => (
                <path
                  key={idx}
                  d={`M${cx - 4} ${cy} C${cx - 5} ${cy - 6} ${cx + 5} ${cy - 6} ${cx + 4} ${cy} Z`}
                  fill="#C24B3A"
                  stroke="#3A2E26"
                  strokeWidth="0.95"
                />
              ))}
            </g>
          )}
        </SpeciesRoot>
      );

    case "krishnachura":
      return (
        <SpeciesRoot silhouetteOnly={silhouetteOnly}>
          {/* Wide flared trunk dividing into umbrella arms */}
          <g transform={trunkT}>
            <path
              d="M81 154 C85 138 86 116 87 96 L93 96 C94 116 95 138 99 154 Z"
              fill="#7F7163"
              stroke="#3A2E26"
              strokeWidth="1.4"
            />
            <path d="M88 102 L48 74 M90 98 L88 64 M92 102 L134 74" stroke="#7F7163" strokeWidth="3" strokeLinecap="round" />
          </g>
          {/* Wide flat-topped fern-like umbrella canopy */}
          <g className={swayClass} opacity={canopyProgress} transform={canopyT}>
            <path
              d="M22 72 C24 52 50 44 90 44 C130 44 156 52 158 72 C136 80 44 80 22 72 Z"
              fill="#4A7548"
              stroke="#3A2E26"
              strokeWidth="1.3"
            />
          </g>
          {/* Fiery scarlet Royal Poinciana canopy bursts */}
          {bloomProgress > 0.05 && (
            <g data-bloom="true" opacity={bloomProgress}>
              <path
                d="M32 66 C34 48 60 38 90 38 C122 38 148 48 148 66 C126 70 108 60 90 62 C72 60 54 70 32 66 Z"
                fill="#C94B38"
                stroke="#3A2E26"
                strokeWidth="1.15"
              />
              <circle cx="56" cy="52" r="2.2" fill="#E39E3B" />
              <circle cx="90" cy="47" r="2.5" fill="#E39E3B" />
              <circle cx="124" cy="52" r="2.2" fill="#E39E3B" />
            </g>
          )}
        </SpeciesRoot>
      );

    case "banyan":
    default:
      return (
        <SpeciesRoot silhouetteOnly={silhouetteOnly}>
          {/* Gnarled main trunk + hanging aerial prop-root pillars */}
          <g transform={trunkT}>
            <path
              d="M80 154 C83 130 84 108 86 90 L94 90 C96 108 97 130 100 154 Z"
              fill="#6B5A4C"
              stroke="#3A2E26"
              strokeWidth="1.45"
            />
            <path d="M86 98 L40 84 M94 98 L140 84" stroke="#6B5A4C" strokeWidth="3.4" strokeLinecap="round" />
            {/* Iconic vertical aerial prop roots */}
            <path d="M48 86 C47 110 47 132 45 154 M58 90 C58 112 58 134 57 154 M124 89 C124 112 124 134 125 154 M134 86 C135 110 135 132 137 154" stroke="#6B5A4C" strokeWidth="2.4" strokeLinecap="round" fill="none" />
          </g>
          {/* Monumental wide horizontal canopy */}
          <g className={swayClass} opacity={canopyProgress} transform={canopyT}>
            <path
              d="M20 84 C16 64 36 46 62 46 C76 30 104 30 118 46 C144 46 164 64 160 84 C144 98 36 98 20 84 Z"
              fill="#284B34"
              stroke="#3A2E26"
              strokeWidth="1.35"
            />
            <path
              d="M40 76 C38 62 56 48 90 48 C124 48 142 62 140 76 C122 86 58 86 40 76 Z"
              fill="#3B6444"
              stroke="#3A2E26"
              strokeWidth="1.15"
            />
          </g>
          {bloomProgress > 0.05 && (
            <g data-bloom="true" opacity={bloomProgress}>
              <circle cx="52" cy="76" r="2.5" fill="#B85846" stroke="#3A2E26" strokeWidth="0.7" />
              <circle cx="76" cy="68" r="2.5" fill="#B85846" stroke="#3A2E26" strokeWidth="0.7" />
              <circle cx="106" cy="70" r="2.5" fill="#B85846" stroke="#3A2E26" strokeWidth="0.7" />
              <circle cx="128" cy="76" r="2.5" fill="#B85846" stroke="#3A2E26" strokeWidth="0.7" />
            </g>
          )}
        </SpeciesRoot>
      );
  }
}
