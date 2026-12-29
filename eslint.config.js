import js from '@eslint/js';
import globals from 'globals';
import react from 'eslint-plugin-react';
import reactHooks from 'eslint-plugin-react-hooks';
import reactRefresh from 'eslint-plugin-react-refresh';

export default [
	{ignores: ['dist', 'build', 'public', '.cache', '.opencode']},
	{settings: {react: {version: '18.2'}}},
	js.configs.recommended,
	react.configs.flat.recommended,
	react.configs.flat['jsx-runtime'],
	{
		files: ['**/*.{js,jsx}'],
		languageOptions: {globals: globals.browser},
		plugins: {'react-hooks': reactHooks, 'react-refresh': reactRefresh},
		rules: {
			...reactHooks.configs.recommended.rules,
			'react-refresh/only-export-components': ['warn', {allowConstantExport: true}],
			'react/prop-types': 'off',
			'no-empty': ['error', {allowEmptyCatch: true}],
		},
	},
	{
		// Node: build tooling and scripts
		files: ['*.config.js', 'scripts/**'],
		languageOptions: {globals: globals.node},
	},
	{
		// Node (CommonJS): Vercel serverless functions
		files: ['api/**/*.js'],
		languageOptions: {sourceType: 'commonjs', globals: globals.node},
	},
];
