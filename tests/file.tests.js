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