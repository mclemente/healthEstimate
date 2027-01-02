import { defineConfig, globalIgnores } from "@eslint/config-helpers";
import js from "@eslint/js";
import htmlEslint from "@html-eslint/eslint-plugin";
import parser from "@html-eslint/parser";
import stylistic from "@stylistic/eslint-plugin";
import jsdoc from "eslint-plugin-jsdoc";
import globals from "globals";

export default defineConfig([
	globalIgnores(["foundry/**/*"]),
	{
		extends: [js.configs.recommended],

		plugins: {
			"@html-eslint": htmlEslint,
			"@stylistic": stylistic,
			"@jsdoc": jsdoc,
		},

		languageOptions: {
			globals: {
				...globals.browser,
				...globals.jquery,
				CONFIG: "readonly",
				CONST: "readonly",
				// Global classes
				Color: "readonly",
				Handlebars: "readonly",
				Hooks: "readonly",
				PIXI: "readonly",
				ProseMirror: "readonly",
				Roll: "readonly",
				User: "readonly",
				// global namespaces
				canvas: "readonly",
				foundry: "readonly",
				game: "readonly",
				ui: "readonly",
				// global functions
				fromUuid: "readonly",
				fromUuidSync: "readonly",
				getDocumentClass: "readonly",
				_del: "readonly",
				_replace: "readonly",
				_loc: "readonly",
				// project classes
				chroma: "readonly",
				Grapick: "readonly",
			},

			ecmaVersion: "latest",
      		sourceType: "module",
		},
		rules: {
			// "no-undef": "off",
			"no-unused-vars": 0,

			"@stylistic/indent": ["error", "tab", {
				SwitchCase: 1,
			}],

			"@stylistic/quotes": ["error", "double"],
			"@stylistic/semi": ["error", "always"],
			"@stylistic/quote-props": ["error", "as-needed"],
			"@stylistic/array-bracket-newline": ["error", "consistent"],
			"@stylistic/key-spacing": "error",
			"@stylistic/comma-dangle": ["error", "always-multiline"],
			"@stylistic/space-in-parens": ["error", "never"],
			"@stylistic/space-infix-ops": 2,
			"@stylistic/keyword-spacing": 2,
			"@stylistic/semi-spacing": 2,
			"@stylistic/no-multi-spaces": 2,
			"@stylistic/no-extra-semi": 2,
			"@stylistic/no-whitespace-before-property": 2,
			"@stylistic/space-unary-ops": 2,

			"@stylistic/no-multiple-empty-lines": ["error", {
				max: 1,
				maxEOF: 0,
			}],

			"@stylistic/object-curly-spacing": ["error", "always"],
			"@stylistic/comma-spacing": ["error"],
			"@stylistic/space-before-blocks": 2,
			"@stylistic/arrow-spacing": 2,
			"@stylistic/eol-last": ["error", "always"],

			"@stylistic/no-mixed-operators": "error",

			"@jsdoc/require-jsdoc": ["warn", {
				require: { ClassExpression: true, FunctionDeclaration: true, MethodDefinition: true },
				enableFixer: false,
				checkSetters: "no-getter",
				checkConstructors: false,
			}],
			"@jsdoc/require-description": ["warn", { checkConstructors: false, contexts: ["FunctionDeclaration", "ClassDeclaration"] }],
			"@jsdoc/require-description-complete-sentence": "warn",
		},
	}, {
		files: ["**/*.hbs", "**/*.html"],

		languageOptions: {
			parser: parser,
		},

		...htmlEslint.configs.recommended,

		rules: {
			"@html-eslint/attrs-newline": ["off", {
				closeStyle: "sameline",
				ifAttrsMoreThan: 9,
			}],

			"@html-eslint/indent": ["error", "tab"],
		},
	},
]);
