import fs from 'node:fs/promises';
import path from 'node:path';
import valueParser from 'postcss-value-parser';
import { resolveId } from './resolve-id.mjs';

// return custom selectors from the css root, conditionally removing them
export default async function getCustomPropertiesFromRoot(root, resolver, postcss) {
	// initialize custom selectors
	let customProperties = Object(null);

	// resolve current file directory
	let sourceDir = process.cwd();
	if (root.source && root.source.input && root.source.input.file) {
		sourceDir = path.dirname(root.source.input.file);
	}

	// recursively add custom properties from @import statements
	const importPromises = [];
	root.walkAtRules('import', atRule => {
		const fileName = unprefixModuleTilde(parseImportParams(atRule.params) ?? '');
		if (!fileName) {
			return;
		}

		if (path.isAbsolute(fileName)) {
			importPromises.push(getCustomPropertiesFromCSSFile(fileName, resolver, postcss));
		} else {
			const promise = resolveId(fileName, sourceDir, {
				paths: resolver.paths,
				extensions: resolver.extensions,
				moduleDirectories: resolver.moduleDirectories,
			})
				.then((filePath) => getCustomPropertiesFromCSSFile(filePath, resolver, postcss))
				.catch(() => {});

			importPromises.push(promise);
		}
	});

	root.walkAtRules('property', atRule => {
		const nodes = valueParser(atRule.params).nodes;
		const names = [];

		for (let i = 0; i < nodes.length; i++) {
			let node = nodes[i];

			if (node.type === 'word' && node.value.startsWith('--')) {
				names.push(node.value);

				while (!(node.type === 'div' && node.value === ',')) {
					i++;
					node = nodes[i];

					if (!node) {
						break;
					}
				}
			}
		}

		const atProperty = {
			inherits: undefined,
			syntax: undefined,
			initialValue: undefined,
		};

		atRule.each((descriptor) => {
			if (descriptor.type !== 'decl') {
				return;
			}

			switch (descriptor.prop) {
				case 'initial-value':
					atProperty.initialValue = descriptor.value;
					return;
				case 'syntax':
					atProperty.syntax = descriptor.value.trim();
					break;
				case 'inherits':
					atProperty.inherits = descriptor.value.trim();
					break;
			}
		});

		if (typeof atProperty.inherits === 'undefined' ||
			typeof atProperty.syntax === 'undefined'
		) {

			return;
		}

		if (atProperty.syntax === '*' || atProperty.syntax === '\'*\'' || atProperty.syntax === '"*"') {
			names.forEach((name) => {
				customProperties[name] = {};
			});

			return;
		}

		if (typeof atProperty.initialValue === 'undefined') {

			return;
		}

		names.forEach((name) => {
			customProperties[name] = {};
		});
	});

	(await Promise.all(importPromises)).forEach(propertiesFromImport => {
		customProperties = Object.assign(customProperties, propertiesFromImport);
	});

	// for each custom property declaration
	root.walkDecls(decl => {
		if (!decl.variable || !decl.prop.startsWith('--')) {
			return;
		}

		// write the parsed value to the custom property
		customProperties[decl.prop] = {};
	});

	// return all custom properties, preferring :root properties over html properties
	return customProperties;
}

async function getCustomPropertiesFromCSSFile(from, resolver, postcss) {
	try {
		const css = await fs.readFile(from, 'utf8');
		const root = postcss.parse(css, { from });

		return await getCustomPropertiesFromRoot(root, resolver, postcss);
	} catch (e) {
		return {};
	}
}

function parseImportParams(params) {
	const nodes = valueParser(params).nodes;
	if (!nodes.length) {
		return;
	}

	for (let i = 0; i < nodes.length; i++) {
		const node = nodes[i];
		if (node.type === 'space' || node.type === 'comment') {
			continue;
		}

		if (node.type === 'string') {
			return node.value;
		}

		if (node.type === 'function' && /url/i.test(node.value)) {
			for (let j = 0; j < node.nodes.length; j++) {
				const urlNode = node.nodes[j];
				if (urlNode.type === 'space' || urlNode.type === 'comment') {
					continue;
				}

				if (urlNode.type === 'word') {
					return urlNode.value;
				}

				if (urlNode.type === 'string') {
					return urlNode.value;
				}

				return false;
			}
		}

		return false;
	}

	return false;
}

/**
 * Raw CSS imports may be prefixed with ~, especially in Webpack or Stencil contexts. 
 * This function removes the prefix before trying to read the file. 
 */
function unprefixModuleTilde(path) {
	return path.replace(/^~/, '');
}
