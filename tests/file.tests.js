function cleanFileTestPrefs() {
	FILE.deletePref('test', 'key', '*');
	FILE.deletePref('test', 'add', '*');
	FILE.deletePref('test', 'delete', '*');
}

TestRunner.add("file_pluginDependencies", function () {
	var plugin;
	var requires = {};
	var i;
	for (i = 0; i < WinIBWPlugins.length; i++) {
		if (WinIBWPlugins[i].id === 'file') {
			plugin = WinIBWPlugins[i];
			break;
		}
	}
	TestRunner.assert(typeof plugin !== 'undefined', 'FILE plugin should be registered');
	if (typeof plugin === 'undefined') return false;
	for (i = 0; i < plugin.requires.length; i++) {
		requires[plugin.requires[i].id] = true;
	}
	TestRunner.assert(requires.misc === true, 'FILE should require misc');
	TestRunner.assert(requires.notify === true, 'FILE should require notify');
	TestRunner.assert(plugin.isReady() === true, 'FILE should report its required APIs as ready');
	return true;
});

TestRunner.add("file_openPrefs", function () {
	try {
		var prefFile = FILE.openPrefs();
		TestRunner.assert(prefFile !== null, 'FILE.openPrefs should return a valid file input');
		TestRunner.assert(typeof prefFile.readLine === 'function', 'prefFile should have a readLine function');
	} catch (e) {
		TestRunner.assert(false, 'FILE.openPrefs threw an error: ' + e.message);
	}
	return true;
});

TestRunner.add("file_getPrefs", function () {
	cleanFileTestPrefs();
	FILE.addPref('test', 'key', 'value');
	try {
		var prefs = FILE.getPrefs();
		TestRunner.assert(typeof prefs == 'object', 'prefs should be an object');
		TestRunner.assert(Array.isArray(prefs['test']['key']), 'prefs[test][key] should always be an array');
		TestRunner.assert(prefs['test']['key'][0] === 'value', 'prefs[test][key][0] should have the value "value"');
	} catch (e) {
		TestRunner.assert(false, 'FILE.getPrefs threw an error: ' + e.message);
	}
	//cleanFileTestPrefs();
	return true;
});

TestRunner.add("file_getPrefs_section_only", function () {
	cleanFileTestPrefs();
	FILE.addPref('test', 'key', 'value');
	try {
		var prefs = FILE.getPrefs('test');
		TestRunner.assert(typeof prefs == 'object', 'prefs should be an object');
		TestRunner.assert(Array.isArray(prefs['key']), 'prefs["key"] should always be an array');
		TestRunner.assert(prefs['key'][0] === 'value', 'prefs["key"][0] should have the value "value"');
	} catch (e) {
		TestRunner.assert(false, 'FILE.getPrefs threw an error: ' + e.message);
	}
	cleanFileTestPrefs();
	return true;
});

TestRunner.add("file_getPrefs_section_and_key", function () {
	cleanFileTestPrefs();
	FILE.addPref('test', 'key', 'value');
	try {
		var prefs = FILE.getPrefs('test', 'key');
		TestRunner.assert(Array.isArray(prefs), 'prefs should always be an array when section and key are provided');
		TestRunner.assert(prefs[0] === 'value', 'prefs[0] should have the value "value"');
	} catch (e) {
		TestRunner.assert(false, 'FILE.getPrefs threw an error: ' + e.message);
	}
	cleanFileTestPrefs();
	return true;
});

TestRunner.add("file_addPref", function () {
	cleanFileTestPrefs();
	FILE.addPref('test', 'add', 'url1');
	try {
		var ok = FILE.addPref('test', 'add', 'url2');
		var prefs = FILE.getPrefs('test', 'add');
		TestRunner.assert(ok === true, 'FILE.addPref should return true on success');
		TestRunner.assertEqual(prefs[0], 'url1', 'prefs[test][add][0] should contain url1');
		TestRunner.assertEqual(prefs[1], 'url2', 'prefs[test][add][1] should contain url2');
		//FILE.deletePref('test', 'add', 'url1');
		//FILE.deletePref('test', 'add', 'url2');
	} catch (e) {
		TestRunner.assert(false, 'FILE.addPref threw an error: ' + e.message);
	}
	cleanFileTestPrefs();
	return true;
});

TestRunner.add("file_deletePref", function () {
	cleanFileTestPrefs();
	FILE.addPref('test', 'delete', 'url1');
	try {
		var ok = FILE.deletePref('test', 'delete', 'url1');
		TestRunner.assert(ok === true, 'FILE.deletePref should return true on success');
		var prefs = FILE.getPrefs('test', 'delete');
		TestRunner.assert(typeof prefs === 'undefined', 'prefs[test][delete] should be undefined after deletion');
	} catch (e) {
		TestRunner.assert(false, 'FILE.deletePref threw an error: ' + e.message);
	}
	cleanFileTestPrefs();
	return true;
});

TestRunner.add("file_prefExists", function () {
	cleanFileTestPrefs();
	FILE.addPref('test', 'add', 'url1');
	FILE.addPref('test', 'add', 'url2');
	try {
		TestRunner.assert(FILE.prefExists('test', 'add', 'url1') === true,
			'FILE.prefExists should find an existing value');
		TestRunner.assert(FILE.prefExists('test', 'add', ['missing', 'url2']) === false,
			'FILE.prefExists should detect an missing value');
		TestRunner.assert(FILE.prefExists('test', 'add', 'missing') === false,
			'FILE.prefExists should reject a missing value');
	} catch (e) {
		TestRunner.assert(false, 'FILE.prefExsits threw an error: ' + e.message);
	}
	cleanFileTestPrefs();
	return true;
});

TestRunner.add("file_fileExists", function () {
	var prefFile = FILE.openPrefs();
	var prefPath = prefFile.getPath();
	prefFile.close();

	TestRunner.assert(FILE.exists('ProfD', FILE.PREFS_PATH) === true,
		'FILE.fileExists should find an existing file');
	TestRunner.assert(FILE.exists('ProfD', FILE.PREFS_PATH + '.missing') === false,
		'FILE.fileExists should reject a missing file');
	return true;
});

TestRunner.add("file_checkInstallation", function () {
	cleanFileTestPrefs();
	var installObj = {
		test: {
			key: [
				'value1',
				'value2'
			]
		}
	};
	TestRunner.assert(FILE.checkInstallation(installObj) === false,
		'FILE.checkInstallation should return false for not yet installed prefs');

	FILE.addPref('test', 'key', 'value1');
	FILE.addPref('test', 'key', 'value2');
	try {
		TestRunner.assert(FILE.checkInstallation(installObj) === true,
			'FILE.checkInstallation should return true for already installed prefs');
	} catch (e) {
		TestRunner.assert(false, 'FILE.checkInstallation threw an error: ' + e.message);
	}
	cleanFileTestPrefs();
	return true;
});

TestRunner.add("file_install", function () {
	cleanFileTestPrefs();
	var installObj = {
		test: {
			key: [
				'value1',
				'value2'
			]
		}
	};
	try {
		var ok = FILE.install(installObj);
		TestRunner.assert(ok === true, 'FILE.install should return true on success');
		TestRunner.assert(FILE.checkInstallation(installObj) === true,
			'FILE.checkInstallation should return true after installation');
	} catch (e) {
		TestRunner.assert(false, 'FILE.install threw an error: ' + e.message);
	}
	cleanFileTestPrefs();
	return true;
});