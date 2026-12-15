import nextPlugin from "eslint-config-next";

// Feature modules, with the features each one may import.
const featureDependencies = {
  auth: [],
  projects: ["auth"],
  "project-list": ["auth", "projects"],
  counter: ["auth", "projects"],
};

const features = Object.keys(featureDependencies);
const entryPoints = ["./index.ts", "./server.ts"];

const boundaryZones = [
  {
    target: "./src/shared",
    from: ["./src/features", "./src/app"],
    message: "shared/ must not depend on features or routes.",
  },
  {
    target: "./src/features",
    from: "./src/app",
    message: "Features must not depend on routes.",
  },
  ...features.map((feature) => ({
    target: "./src/app",
    from: `./src/features/${feature}`,
    except: entryPoints,
    message: `Import from "@/features/${feature}" or "@/features/${feature}/server".`,
  })),
  ...Object.entries(featureDependencies).flatMap(([feature, allowed]) =>
    features
      .filter((other) => other !== feature)
      .map((other) => ({
        target: `./src/features/${feature}`,
        from: `./src/features/${other}`,
        except: allowed.includes(other) ? entryPoints : [],
        message: allowed.includes(other)
          ? `Import from "@/features/${other}" or "@/features/${other}/server".`
          : `${feature} must not depend on ${other}.`,
      })),
  ),
];

const eslintConfig = [
  ...nextPlugin,
  {
    files: ["src/**/*.{ts,tsx}"],
    rules: {
      "import/no-restricted-paths": [
        "error",
        { basePath: import.meta.dirname, zones: boundaryZones },
      ],
    },
  },
  {
    files: ["src/features/{projects,project-list,counter}/**/*.{ts,tsx}"],
    ignores: [
      "src/features/{projects,project-list}/queries.ts",
      "**/*.test.ts",
    ],
    rules: {
      "no-restricted-imports": [
        "error",
        {
          patterns: [
            {
              regex: "shared/db(/index)?$",
              message:
                "Only queries.ts may use the database, so ownership checks can't be skipped.",
            },
          ],
        },
      ],
    },
  },
  {
    ignores: [
      "node_modules/**",
      ".next/**",
      "out/**",
      "build/**",
      "next-env.d.ts",
    ],
  },
];

export default eslintConfig;
