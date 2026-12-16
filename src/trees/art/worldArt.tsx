import { SpeciesRoot, type SpeciesRenderProps } from "./botanicalShapes";

/**
 * Species-accurate botanical illustrations for all 20 World favourite trees.
 * Coordinate space: 180 x 180, root collar anchored at (90, 154).
 */
export function renderWorldSpecies(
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
    case "oak":
      return (
        <SpeciesRoot silhouetteOnly={silhouetteOnly}>
          <g transform={trunkT}>
            <path d="M81 154 C84 134 85 114 86 94 L94 94 C94 114 96 134 100 154 Z" fill="#544235" stroke="#3A2E26" strokeWidth="1.45" />
            <path d="M87 108 L56 92 L59 87 L88 101 Z" fill="#544235" stroke="#3A2E26" strokeWidth="1.25" />
            <path d="M93 102 L124 88 L121 83 L92 95 Z" fill="#544235" stroke="#3A2E26" strokeWidth="1.25" />
          </g>
          <g className={swayClass} opacity={canopyProgress} transform={canopyT}>
            <path
              d="M36 96 C24 84 30 62 48 58 C56 38 86 34 100 44 C118 36 144 48 142 70 C154 84 142 106 120 104 C104 112 52 110 36 96 Z"
              fill="#3B5E3A"
              stroke="#3A2E26"
              strokeWidth="1.35"
            />
            <path
              d="M58 84 C52 72 64 56 84 58 C94 48 114 54 116 70 C124 78 114 94 96 92 C80 96 64 92 58 84 Z"
              fill="#567C4F"
              stroke="#3A2E26"
              strokeWidth="1.15"
            />
          </g>
          {bloomProgress > 0.05 && (
            <g data-bloom="true" opacity={bloomProgress}>
              {[
                [56, 94],
                [96, 86],
                [124, 92],
              ].map(([cx, cy], i) => (
                <g key={i} transform={`translate(${cx}, ${cy})`}>
                  <ellipse cx="0" cy="3" rx="3.2" ry="4.2" fill="#A8824B" stroke="#3A2E26" strokeWidth="0.9" />
                  <path d="M-3.5 0 Q0 -3.5 3.5 0 Z" fill="#6B5038" stroke="#3A2E26" strokeWidth="0.9" />
                </g>
              ))}
            </g>
          )}
        </SpeciesRoot>
      );

    case "birch":
      return (
        <SpeciesRoot silhouetteOnly={silhouetteOnly}>
          {/* Slender multi-stem paper-white bark with dark lenticels */}
          <g transform={trunkT}>
            <path d="M84 154 C82 120 77 90 73 56 L77 56 C81 90 87 120 89 154 Z" fill="#E8E1D5" stroke="#3A2E26" strokeWidth="1.25" />
            <path d="M90 154 C92 118 98 84 103 48 L107 48 C102 84 97 118 95 154 Z" fill="#EFE9DD" stroke="#3A2E26" strokeWidth="1.25" />
            <path d="M81 132 H85 M78 110 H83 M75 86 H79 M92 126 H97 M96 102 H101 M99 78 H104" stroke="#4A3F37" strokeWidth="1.3" strokeLinecap="round" />
          </g>
          <g className={swayClass} opacity={canopyProgress} transform={canopyT}>
            <ellipse cx="64" cy="68" rx="18" ry="20" fill="#5F8756" stroke="#3A2E26" strokeWidth="1.15" />
            <ellipse cx="110" cy="60" rx="22" ry="24" fill="#6D9662" stroke="#3A2E26" strokeWidth="1.15" />
            <ellipse cx="86" cy="46" rx="20" ry="18" fill="#7CA370" stroke="#3A2E26" strokeWidth="1.15" />
          </g>
          {bloomProgress > 0.05 && (
            <g data-bloom="true" opacity={bloomProgress}>
              <path d="M62 82 L60 92 M96 74 L95 84 M118 76 L119 86" stroke="#B5B06B" strokeWidth="2.2" strokeLinecap="round" />
            </g>
          )}
        </SpeciesRoot>
      );

    case "apple":
      return (
        <SpeciesRoot silhouetteOnly={silhouetteOnly}>
          <g transform={trunkT}>
            <path d="M83 154 C85 134 86 116 88 98 L94 98 C95 116 96 134 98 154 Z" fill="#614F42" stroke="#3A2E26" strokeWidth="1.4" />
            <path d="M88 112 L64 94 M92 108 L116 92" stroke="#614F42" strokeWidth="3" strokeLinecap="round" />
          </g>
          <g className={swayClass} opacity={canopyProgress} transform={canopyT}>
            <path
              d="M42 98 C32 82 42 58 62 54 C72 38 106 38 118 54 C138 58 146 82 136 98 C124 114 54 114 42 98 Z"
              fill="#446B42"
              stroke="#3A2E26"
              strokeWidth="1.3"
            />
            <circle cx="88" cy="76" r="22" fill="#5A8354" fillOpacity="0.65" />
          </g>
          {bloomProgress > 0.05 && (
            <g data-bloom="true" opacity={bloomProgress}>
              <circle cx="58" cy="84" r="4.5" fill="#C25646" stroke="#3A2E26" strokeWidth="1" />
              <circle cx="92" cy="72" r="4.5" fill="#C25646" stroke="#3A2E26" strokeWidth="1" />
              <circle cx="118" cy="86" r="4.5" fill="#C25646" stroke="#3A2E26" strokeWidth="1" />
              <circle cx="76" cy="95" r="4.2" fill="#C25646" stroke="#3A2E26" strokeWidth="1" />
              <circle cx="105" cy="60" r="2.6" fill="#F5DFDA" stroke="#3A2E26" strokeWidth="0.7" />
            </g>
          )}
        </SpeciesRoot>
      );

    case "pine":
      return (
        <SpeciesRoot silhouetteOnly={silhouetteOnly}>
          {/* Bare lower trunk with warm terracotta upper bark */}
          <g transform={trunkT}>
            <path d="M85 154 L87 104 L93 104 L95 154 Z" fill="#594C43" stroke="#3A2E26" strokeWidth="1.4" />
            <path d="M87 106 L88 54 L92 54 L93 106 Z" fill="#A86448" stroke="#3A2E26" strokeWidth="1.3" />
            <path d="M89 82 L66 70 M91 74 L116 62" stroke="#A86448" strokeWidth="2.4" strokeLinecap="round" />
          </g>
          {/* Asymmetrical pine needle cloud pads */}
          <g className={swayClass} opacity={canopyProgress} transform={canopyT}>
            <ellipse cx="62" cy="70" rx="22" ry="12" fill="#2B4D3B" stroke="#3A2E26" strokeWidth="1.25" />
            <ellipse cx="116" cy="60" rx="22" ry="12" fill="#274736" stroke="#3A2E26" strokeWidth="1.25" />
            <ellipse cx="90" cy="44" rx="28" ry="14" fill="#365D46" stroke="#3A2E26" strokeWidth="1.25" />
          </g>
          {bloomProgress > 0.05 && (
            <g data-bloom="true" opacity={bloomProgress}>
              <ellipse cx="68" cy="74" rx="2.8" ry="4.2" fill="#75543E" stroke="#3A2E26" strokeWidth="0.8" />
              <ellipse cx="108" cy="64" rx="2.8" ry="4.2" fill="#75543E" stroke="#3A2E26" strokeWidth="0.8" />
            </g>
          )}
        </SpeciesRoot>
      );

    case "orange":
      return (
        <SpeciesRoot silhouetteOnly={silhouetteOnly}>
          <g transform={trunkT}>
            <path d="M85 154 L87 108 L93 108 L95 154 Z" fill="#6B5949" stroke="#3A2E26" strokeWidth="1.4" />
          </g>
          <g className={swayClass} opacity={canopyProgress} transform={canopyT}>
            <path
              d="M48 106 C38 88 46 60 66 52 C78 40 102 40 114 52 C134 60 142 88 132 106 C118 118 62 118 48 106 Z"
              fill="#2C5438"
              stroke="#3A2E26"
              strokeWidth="1.3"
            />
          </g>
          {bloomProgress > 0.05 && (
            <g data-bloom="true" opacity={bloomProgress}>
              <circle cx="66" cy="82" r="4.8" fill="#DC8438" stroke="#3A2E26" strokeWidth="1" />
              <circle cx="94" cy="66" r="4.8" fill="#DC8438" stroke="#3A2E26" strokeWidth="1" />
              <circle cx="114" cy="88" r="4.8" fill="#DC8438" stroke="#3A2E26" strokeWidth="1" />
              <circle cx="84" cy="96" r="4.4" fill="#E39448" stroke="#3A2E26" strokeWidth="1" />
              <circle cx="76" cy="62" r="2.6" fill="#FCF9F2" stroke="#3A2E26" strokeWidth="0.7" />
            </g>
          )}
        </SpeciesRoot>
      );

    case "fig":
      return (
        <SpeciesRoot silhouetteOnly={silhouetteOnly}>
          {/* Twisted pale silver-grey Mediterranean limbs */}
          <g transform={trunkT}>
            <path d="M84 154 C80 136 74 122 60 104 L66 100 C78 114 86 130 90 154 Z" fill="#9A8E82" stroke="#3A2E26" strokeWidth="1.35" />
            <path d="M90 154 C94 132 104 114 120 98 L114 94 C98 110 89 128 86 154 Z" fill="#A69A8E" stroke="#3A2E26" strokeWidth="1.35" />
          </g>
          <g className={swayClass} opacity={canopyProgress} transform={canopyT}>
            <path
              d="M36 102 C28 84 42 64 62 62 C72 44 106 44 118 62 C138 64 148 84 140 102 C126 114 50 114 36 102 Z"
              fill="#4A6B46"
              stroke="#3A2E26"
              strokeWidth="1.3"
            />
          </g>
          {bloomProgress > 0.05 && (
            <g data-bloom="true" opacity={bloomProgress}>
              <path d="M68 92 C65 92 63 97 65 101 C67 104 70 104 72 101 C74 97 71 92 68 92 Z" fill="#7D5258" stroke="#3A2E26" strokeWidth="1" />
              <path d="M110 88 C107 88 105 93 107 97 C109 100 112 100 114 97 C116 93 113 88 110 88 Z" fill="#7D5258" stroke="#3A2E26" strokeWidth="1" />
            </g>
          )}
        </SpeciesRoot>
      );

    case "peach":
      return (
        <SpeciesRoot silhouetteOnly={silhouetteOnly}>
          <g transform={trunkT}>
            <path d="M84 154 L87 104 L93 104 L96 154 Z" fill="#63483B" stroke="#3A2E26" strokeWidth="1.4" />
            <path d="M88 114 L58 84 M92 112 L122 82" stroke="#63483B" strokeWidth="2.8" strokeLinecap="round" />
          </g>
          <g className={swayClass} opacity={canopyProgress} transform={canopyT}>
            <ellipse cx="58" cy="82" rx="22" ry="18" fill="#4B7346" stroke="#3A2E26" strokeWidth="1.25" />
            <ellipse cx="122" cy="80" rx="22" ry="18" fill="#4B7346" stroke="#3A2E26" strokeWidth="1.25" />
            <ellipse cx="90" cy="64" rx="24" ry="20" fill="#5D8757" stroke="#3A2E26" strokeWidth="1.25" />
          </g>
          {bloomProgress > 0.05 && (
            <g data-bloom="true" opacity={bloomProgress}>
              <circle cx="56" cy="86" r="4.6" fill="#DF8F6B" stroke="#3A2E26" strokeWidth="1" />
              <circle cx="118" cy="82" r="4.6" fill="#DF8F6B" stroke="#3A2E26" strokeWidth="1" />
              <circle cx="90" cy="68" r="4.4" fill="#E6A17E" stroke="#3A2E26" strokeWidth="1" />
              <circle cx="72" cy="60" r="2.8" fill="#F2C8C4" stroke="#3A2E26" strokeWidth="0.7" />
              <circle cx="106" cy="58" r="2.8" fill="#F2C8C4" stroke="#3A2E26" strokeWidth="0.7" />
            </g>
          )}
        </SpeciesRoot>
      );

    case "cypress":
      return (
        <SpeciesRoot silhouetteOnly={silhouetteOnly}>
          <g transform={trunkT}>
            <path d="M87 154 L89 126 L91 126 L93 154 Z" fill="#4D4137" stroke="#3A2E26" strokeWidth="1.3" />
          </g>
          {/* Tall narrow flame spire */}
          <g className={swayClass} opacity={canopyProgress} transform={canopyT}>
            <path
              d="M90 18 C98 42 108 82 106 118 C105 130 98 136 90 136 C82 136 75 130 74 118 C72 82 82 42 90 18 Z"
              fill="#274233"
              stroke="#3A2E26"
              strokeWidth="1.35"
            />
            <path
              d="M90 32 C94 58 99 88 97 122 C94 128 88 128 85 122 C83 90 86 60 90 32 Z"
              fill="#3B5D46"
            />
          </g>
          {bloomProgress > 0.05 && (
            <g data-bloom="true" opacity={bloomProgress}>
              <circle cx="84" cy="96" r="2.4" fill="#7A634C" stroke="#3A2E26" strokeWidth="0.8" />
              <circle cx="96" cy="84" r="2.4" fill="#7A634C" stroke="#3A2E26" strokeWidth="0.8" />
            </g>
          )}
        </SpeciesRoot>
      );

    case "juniper":
      return (
        <SpeciesRoot silhouetteOnly={silhouetteOnly}>
          {/* Windswept twisted reddish-grey leaning trunk */}
          <g transform={trunkT}>
            <path
              d="M84 154 C80 136 94 122 100 104 C104 92 94 80 86 72 L91 69 C101 79 112 92 107 108 C101 124 89 138 92 154 Z"
              fill="#7A6454"
              stroke="#3A2E26"
              strokeWidth="1.35"
            />
            <path d="M98 102 L60 94" stroke="#7A6454" strokeWidth="2.6" strokeLinecap="round" />
          </g>
          <g className={swayClass} opacity={canopyProgress} transform={canopyT}>
            <ellipse cx="56" cy="90" rx="20" ry="10" fill="#4E6E5E" stroke="#3A2E26" strokeWidth="1.2" />
            <ellipse cx="110" cy="88" rx="18" ry="9" fill="#3F5E4E" stroke="#3A2E26" strokeWidth="1.2" />
            <ellipse cx="86" cy="64" rx="22" ry="11" fill="#5A7C6A" stroke="#3A2E26" strokeWidth="1.2" />
          </g>
          {bloomProgress > 0.05 && (
            <g data-bloom="true" opacity={bloomProgress}>
              <circle cx="52" cy="88" r="2.2" fill="#5D6B73" stroke="#3A2E26" strokeWidth="0.7" />
              <circle cx="84" cy="62" r="2.2" fill="#5D6B73" stroke="#3A2E26" strokeWidth="0.7" />
              <circle cx="112" cy="86" r="2.2" fill="#5D6B73" stroke="#3A2E26" strokeWidth="0.7" />
            </g>
          )}
        </SpeciesRoot>
      );

    case "olive":
      return (
        <SpeciesRoot silhouetteOnly={silhouetteOnly}>
          {/* Twisted gnarled ancient Mediterranean trunk */}
          <g transform={trunkT}>
            <path
              d="M78 154 C82 136 80 116 86 98 C90 114 92 134 99 154 Z"
              fill="#7A6B5D"
              stroke="#3A2E26"
              strokeWidth="1.4"
            />
            <path d="M85 104 L52 84 M90 100 L126 84" stroke="#7A6B5D" strokeWidth="2.8" strokeLinecap="round" />
          </g>
          <g className={swayClass} opacity={canopyProgress} transform={canopyT}>
            <path
              d="M32 90 C24 72 38 52 58 52 C70 36 108 36 122 52 C142 52 156 72 148 90 C134 104 46 104 32 90 Z"
              fill="#6C7E5E"
              stroke="#3A2E26"
              strokeWidth="1.25"
            />
            <ellipse cx="64" cy="76" rx="14" ry="8" fill="#B7C2AF" fillOpacity="0.6" />
            <ellipse cx="114" cy="74" rx="14" ry="8" fill="#B7C2AF" fillOpacity="0.6" />
          </g>
          {bloomProgress > 0.05 && (
            <g data-bloom="true" opacity={bloomProgress}>
              <ellipse cx="58" cy="84" rx="2.6" ry="3.8" fill="#4E424A" stroke="#3A2E26" strokeWidth="0.8" />
              <ellipse cx="94" cy="76" rx="2.6" ry="3.8" fill="#6D7D4E" stroke="#3A2E26" strokeWidth="0.8" />
              <ellipse cx="122" cy="82" rx="2.6" ry="3.8" fill="#4E424A" stroke="#3A2E26" strokeWidth="0.8" />
            </g>
          )}
        </SpeciesRoot>
      );

    case "willow":
      return (
        <SpeciesRoot silhouetteOnly={silhouetteOnly}>
          <g transform={trunkT}>
            <path d="M83 154 C85 130 86 106 87 86 L94 86 C95 106 96 130 98 154 Z" fill="#59483B" stroke="#3A2E26" strokeWidth="1.45" />
          </g>
          {/* Sweeping fountain of cascading vertical willow curtains */}
          <g className={swayClass} opacity={canopyProgress} transform={canopyT}>
            <path
              d="M34 128 C34 74 54 34 90 34 C126 34 146 74 146 128 C136 116 128 118 122 132 C112 118 102 120 96 132 C86 118 76 120 70 132 C60 118 46 118 34 128 Z"
              fill="#6C8E58"
              stroke="#3A2E26"
              strokeWidth="1.3"
            />
            <path
              d="M52 54 C46 78 44 102 44 122 M68 44 C64 74 62 100 62 124 M90 40 C90 70 90 100 90 124 M112 44 C116 74 118 100 118 124 M128 54 C134 78 136 102 136 122"
              stroke="#3F5C36"
              strokeWidth="1"
              strokeLinecap="round"
              fill="none"
            />
          </g>
        </SpeciesRoot>
      );

    case "eucalyptus":
      return (
        <SpeciesRoot silhouetteOnly={silhouetteOnly}>
          {/* Tall open asymmetrical gum trunk with shedding cream-tan bark */}
          <g transform={trunkT}>
            <path d="M84 154 C85 128 84 102 89 74 L95 74 C92 102 93 128 95 154 Z" fill="#B8A896" stroke="#3A2E26" strokeWidth="1.35" />
            <path d="M88 94 L60 72 M92 86 L120 66" stroke="#B8A896" strokeWidth="2.4" strokeLinecap="round" />
          </g>
          <g className={swayClass} opacity={canopyProgress} transform={canopyT}>
            <ellipse cx="58" cy="70" rx="20" ry="15" fill="#6D8C82" stroke="#3A2E26" strokeWidth="1.2" />
            <ellipse cx="122" cy="64" rx="18" ry="14" fill="#5D7D73" stroke="#3A2E26" strokeWidth="1.2" />
            <ellipse cx="90" cy="48" rx="24" ry="18" fill="#7D9C92" stroke="#3A2E26" strokeWidth="1.2" />
          </g>
          {bloomProgress > 0.05 && (
            <g data-bloom="true" opacity={bloomProgress}>
              <circle cx="54" cy="66" r="2.8" fill="#FCF7EA" stroke="#3A2E26" strokeWidth="0.7" />
              <circle cx="118" cy="60" r="2.8" fill="#FCF7EA" stroke="#3A2E26" strokeWidth="0.7" />
              <circle cx="88" cy="42" r="3" fill="#FCF7EA" stroke="#3A2E26" strokeWidth="0.7" />
            </g>
          )}
        </SpeciesRoot>
      );

    case "maple":
      return (
        <SpeciesRoot silhouetteOnly={silhouetteOnly}>
          <g transform={trunkT}>
            <path d="M84 154 L87 100 L93 100 L96 154 Z" fill="#685B50" stroke="#3A2E26" strokeWidth="1.4" />
            <path d="M88 108 L62 88 M92 106 L118 86" stroke="#685B50" strokeWidth="2.6" strokeLinecap="round" />
          </g>
          <g className={swayClass} opacity={canopyProgress} transform={canopyT}>
            <path
              d="M36 96 C26 78 38 56 58 54 C70 36 108 36 122 54 C142 56 152 78 142 96 C126 110 52 110 36 96 Z"
              fill="#B85A3F"
              stroke="#3A2E26"
              strokeWidth="1.3"
            />
            <ellipse cx="76" cy="70" rx="20" ry="14" fill="#C97B48" stroke="#3A2E26" strokeWidth="1.1" />
            <ellipse cx="112" cy="78" rx="16" ry="11" fill="#A64D34" stroke="#3A2E26" strokeWidth="1.1" />
          </g>
          {bloomProgress > 0.05 && (
            <g data-bloom="true" opacity={bloomProgress}>
              <path d="M68 96 L62 104 M68 96 L74 104" stroke="#C78A52" strokeWidth="1.8" strokeLinecap="round" />
              <path d="M110 92 L104 100 M110 92 L116 100" stroke="#C78A52" strokeWidth="1.8" strokeLinecap="round" />
            </g>
          )}
        </SpeciesRoot>
      );

    case "magnolia":
      return (
        <SpeciesRoot silhouetteOnly={silhouetteOnly}>
          <g transform={trunkT}>
            <path d="M83 154 L87 106 L93 106 L97 154 Z" fill="#8D8278" stroke="#3A2E26" strokeWidth="1.4" />
            <path d="M88 110 L60 88 M92 108 L120 86" stroke="#8D8278" strokeWidth="2.8" strokeLinecap="round" />
          </g>
          <g className={swayClass} opacity={canopyProgress} transform={canopyT}>
            <path
              d="M38 96 C28 80 40 54 62 52 C74 36 106 36 118 52 C140 54 150 80 140 96 C126 110 52 110 38 96 Z"
              fill="#3D5F42"
              stroke="#3A2E26"
              strokeWidth="1.3"
            />
          </g>
          {/* Large upright goblet-shaped cream & dusty-rose Magnolia flowers */}
          {bloomProgress > 0.05 && (
            <g data-bloom="true" opacity={bloomProgress}>
              {[
                [58, 76],
                [88, 56],
                [118, 74],
                [76, 86],
              ].map(([cx, cy], idx) => (
                <g key={idx} transform={`translate(${cx}, ${cy})`}>
                  <path d="M-5 2 C-6 -6 -2 -9 0 -10 C2 -9 6 -6 5 2 Z" fill="#FCF7EE" stroke="#3A2E26" strokeWidth="0.95" />
                  <path d="M-4 2 C-3 -2 3 -2 4 2 Z" fill="#C97C78" />
                </g>
              ))}
            </g>
          )}
        </SpeciesRoot>
      );

    case "ginkgo":
      return (
        <SpeciesRoot silhouetteOnly={silhouetteOnly}>
          <g transform={trunkT}>
            <path d="M84 154 L87 90 L93 90 L96 154 Z" fill="#6B5E52" stroke="#3A2E26" strokeWidth="1.4" />
            <path d="M88 106 L62 84 M92 102 L118 82" stroke="#6B5E52" strokeWidth="2.5" strokeLinecap="round" />
          </g>
          {/* Pure butter-gold angular fan-leaf crown */}
          <g className={swayClass} opacity={canopyProgress} transform={canopyT}>
            <path
              d="M42 92 C34 74 44 52 64 46 C72 28 106 26 116 46 C136 52 146 74 138 92 C122 106 58 106 42 92 Z"
              fill="#D9AD45"
              stroke="#3A2E26"
              strokeWidth="1.3"
            />
            <ellipse cx="90" cy="64" rx="22" ry="18" fill="#E3BC57" stroke="#3A2E26" strokeWidth="1.1" />
          </g>
          {bloomProgress > 0.05 && (
            <g data-bloom="true" opacity={bloomProgress}>
              <circle cx="64" cy="86" r="2.6" fill="#C98A3A" stroke="#3A2E26" strokeWidth="0.8" />
              <circle cx="114" cy="82" r="2.6" fill="#C98A3A" stroke="#3A2E26" strokeWidth="0.8" />
            </g>
          )}
        </SpeciesRoot>
      );

    case "jacaranda":
      return (
        <SpeciesRoot silhouetteOnly={silhouetteOnly}>
          <g transform={trunkT}>
            <path d="M83 154 L87 100 L93 100 L97 154 Z" fill="#7A6E63" stroke="#3A2E26" strokeWidth="1.4" />
            <path d="M88 104 L56 76 M92 102 L124 76" stroke="#7A6E63" strokeWidth="2.6" strokeLinecap="round" />
          </g>
          <g className={swayClass} opacity={canopyProgress} transform={canopyT}>
            <path
              d="M34 84 C28 66 44 46 66 46 C78 32 102 32 114 46 C136 46 152 66 146 84 C130 96 50 96 34 84 Z"
              fill="#4F7552"
              stroke="#3A2E26"
              strokeWidth="1.25"
            />
          </g>
          {/* Muted dusty-periwinkle floral clouds */}
          {bloomProgress > 0.05 && (
            <g data-bloom="true" opacity={bloomProgress}>
              <ellipse cx="58" cy="68" rx="20" ry="13" fill="#8E8399" stroke="#3A2E26" strokeWidth="1.1" />
              <ellipse cx="120" cy="66" rx="20" ry="13" fill="#8E8399" stroke="#3A2E26" strokeWidth="1.1" />
              <ellipse cx="90" cy="52" rx="24" ry="15" fill="#9E94AA" stroke="#3A2E26" strokeWidth="1.1" />
            </g>
          )}
        </SpeciesRoot>
      );

    case "cedar":
      return (
        <SpeciesRoot silhouetteOnly={silhouetteOnly}>
          <g transform={trunkT}>
            <path d="M82 154 L86 58 L94 58 L98 154 Z" fill="#54463A" stroke="#3A2E26" strokeWidth="1.45" />
            <path d="M86 102 H42 M94 102 H138 M86 76 H52 M94 76 H128" stroke="#54463A" strokeWidth="3.2" strokeLinecap="round" />
          </g>
          {/* Flat horizontal table-like foliage shelves */}
          <g className={swayClass} opacity={canopyProgress} transform={canopyT}>
            <rect x="30" y="90" width="120" height="14" rx="7" fill="#2C4A3A" stroke="#3A2E26" strokeWidth="1.25" />
            <rect x="42" y="66" width="96" height="14" rx="7" fill="#375A46" stroke="#3A2E26" strokeWidth="1.25" />
            <rect x="58" y="44" width="64" height="14" rx="7" fill="#426952" stroke="#3A2E26" strokeWidth="1.25" />
          </g>
          {bloomProgress > 0.05 && (
            <g data-bloom="true" opacity={bloomProgress}>
              <ellipse cx="54" cy="87" rx="3" ry="4.5" fill="#8A6C4F" stroke="#3A2E26" strokeWidth="0.9" />
              <ellipse cx="118" cy="63" rx="3" ry="4.5" fill="#8A6C4F" stroke="#3A2E26" strokeWidth="0.9" />
            </g>
          )}
        </SpeciesRoot>
      );

    case "cherry_blossom":
      return (
        <SpeciesRoot silhouetteOnly={silhouetteOnly}>
          <g transform={trunkT}>
            <path d="M82 154 C84 134 86 114 88 94 L94 94 C95 114 96 134 99 154 Z" fill="#573E38" stroke="#3A2E26" strokeWidth="1.4" />
            <path d="M88 106 L52 84 M92 100 L128 80" stroke="#573E38" strokeWidth="3" strokeLinecap="round" />
          </g>
          <g className={swayClass} opacity={canopyProgress} transform={canopyT}>
            <ellipse cx="56" cy="84" rx="22" ry="15" fill="#5B6F4F" stroke="#3A2E26" strokeWidth="1.15" />
            <ellipse cx="124" cy="80" rx="22" ry="15" fill="#5B6F4F" stroke="#3A2E26" strokeWidth="1.15" />
            <ellipse cx="90" cy="62" rx="26" ry="18" fill="#6B805E" stroke="#3A2E26" strokeWidth="1.15" />
          </g>
          {/* Lush pale-blush sakura clouds */}
          {bloomProgress > 0.05 && (
            <g data-bloom="true" opacity={bloomProgress}>
              <path
                d="M30 84 C22 68 36 48 56 48 C68 30 112 30 124 48 C144 48 158 68 148 84 C134 96 44 96 30 84 Z"
                fill="#ECC5BF"
                stroke="#3A2E26"
                strokeWidth="1.2"
              />
              <ellipse cx="90" cy="60" rx="24" ry="14" fill="#F5DDD8" />
              <circle cx="58" cy="70" r="2.2" fill="#C96D68" />
              <circle cx="94" cy="54" r="2.2" fill="#C96D68" />
              <circle cx="122" cy="70" r="2.2" fill="#C96D68" />
            </g>
          )}
        </SpeciesRoot>
      );

    case "baobab":
      return (
        <SpeciesRoot silhouetteOnly={silhouetteOnly}>
          {/* Unmistakable massive swollen bottle trunk */}
          <g transform={trunkT}>
            <path
              d="M68 154 C65 130 68 96 76 74 L60 56 L66 53 L83 68 L90 50 L96 68 L114 53 L120 56 L104 74 C112 96 115 130 112 154 Z"
              fill="#8C7768"
              stroke="#3A2E26"
              strokeWidth="1.45"
              strokeLinejoin="round"
            />
          </g>
          {/* Sparse palmate leaf tufts at stubby top branch tips */}
          <g className={swayClass} opacity={canopyProgress} transform={canopyT}>
            <ellipse cx="56" cy="54" rx="14" ry="8" fill="#567549" stroke="#3A2E26" strokeWidth="1.2" />
            <ellipse cx="90" cy="46" rx="16" ry="9" fill="#638454" stroke="#3A2E26" strokeWidth="1.2" />
            <ellipse cx="124" cy="54" rx="14" ry="8" fill="#567549" stroke="#3A2E26" strokeWidth="1.2" />
          </g>
          {bloomProgress > 0.05 && (
            <g data-bloom="true" opacity={bloomProgress}>
              <ellipse cx="64" cy="68" rx="3.2" ry="5" fill="#7C6548" stroke="#3A2E26" strokeWidth="0.9" />
              <ellipse cx="116" cy="68" rx="3.2" ry="5" fill="#7C6548" stroke="#3A2E26" strokeWidth="0.9" />
              <circle cx="90" cy="60" r="2.8" fill="#FCF9F2" stroke="#3A2E26" strokeWidth="0.8" />
            </g>
          )}
        </SpeciesRoot>
      );

    case "sequoia":
    default:
      return (
        <SpeciesRoot silhouetteOnly={silhouetteOnly}>
          {/* Massive cinnamon-red tapered ancient column */}
          <g transform={trunkT}>
            <path
              d="M72 154 C76 122 80 86 85 40 L95 40 C100 86 104 122 108 154 Z"
              fill="#8F4F38"
              stroke="#3A2E26"
              strokeWidth="1.45"
            />
            <path d="M84 146 L86 76 M92 146 L91 84 M98 148 L96 106" stroke="#5E3122" strokeWidth="1.15" strokeLinecap="round" />
          </g>
          <g className={swayClass} opacity={canopyProgress} transform={canopyT}>
            <path
              d="M90 16 C106 32 116 58 112 82 C106 90 98 92 90 90 C82 92 74 90 68 82 C64 58 74 32 90 16 Z"
              fill="#233E2E"
              stroke="#3A2E26"
              strokeWidth="1.35"
            />
            <ellipse cx="74" cy="96" rx="14" ry="8" fill="#2E4E3A" stroke="#3A2E26" strokeWidth="1.15" />
            <ellipse cx="106" cy="92" rx="14" ry="8" fill="#2E4E3A" stroke="#3A2E26" strokeWidth="1.15" />
          </g>
          {bloomProgress > 0.05 && (
            <g data-bloom="true" opacity={bloomProgress}>
              <ellipse cx="76" cy="84" rx="2.6" ry="3.8" fill="#6E4B3A" stroke="#3A2E26" strokeWidth="0.8" />
              <ellipse cx="104" cy="80" rx="2.6" ry="3.8" fill="#6E4B3A" stroke="#3A2E26" strokeWidth="0.8" />
            </g>
          )}
        </SpeciesRoot>
      );
  }
}
