import coreWebVitals from "eslint-config-next/core-web-vitals";
import typescript from "eslint-config-next/typescript";

/* eslint-config-next 16 est nativement en « flat config » : il s'importe
   directement, sans passer par FlatCompat (qui produit une configuration
   circulaire avec cette version). */
const eslintConfig = [
    {
        ignores: [
            ".next/**",
            // L'app mobile : le build exporté et les projets natifs (générés).
            "out/**",
            "android/**",
            "ios/**",
            "node_modules/**",
            "*.js",
            "assets/**",
            "public/**",
            "content/**",
            "scripts/**",
            "tests/**",
        ],
    },
    ...coreWebVitals,
    ...typescript,
    {
        // Les règles du jeu (src/lib/game/) ne connaissent ni React ni Next :
        // des fonctions pures, testées telles quelles (tests/), que l'appli
        // appelle. Sans cette règle, un `useState` finirait par s'y glisser.
        files: ["src/lib/game/**"],
        rules: {
            "no-restricted-imports": [
                "error",
                {
                    patterns: [
                        {
                            group: [
                                "react",
                                "react-dom",
                                "next",
                                "next/*",
                                "@/app/*",
                                "@/components/*",
                            ],
                            message:
                                "Les règles du jeu restent pures : pas de React ni de Next ici (voir eslint.config.mjs).",
                        },
                    ],
                },
            ],
        },
    },
];

export default eslintConfig;
