var Notify;
var FILE = {
    PREFS_PATH: '\\Prefs\\user_Prefs.txt'
};

FILE.install = function (o) {
    if (typeof o !== 'object' || o === null) {
        Notify.error('Invalid installation object');
        return false;
    }

    if (FILE.checkInstallation(o)) {
        Notify.info('Already installed');
        return true;
    }


    for (var section in o) {
        if (o.hasOwnProperty(section)) {
            for (var key in o[section]) {
                if (o[section].hasOwnProperty(key)) {
                    var values = FILE._forceArray(o[section][key]);
                    for (var i = 0; i < values.length; i++) {
                        if (!FILE.addPref(section, key, values[i])) {
                            return false;
                        }
                    }
                }
            }
        }
    }
    return true;
};

/**
 * Normalizes a value that may be undefined, a single string or an array
 * of strings into an array of strings.
 *
 * @param {string|Array|undefined} values
 * @return {Array} array of strings (empty if values is undefined)
 * Checks whether a file can be opened relative to a WinIBW special directory.
 * @param {string} theDirName - "BinDir" or "ProfD"
 * @param {string} relativePath
FILE._forceArray = function (values) {
    if (typeof values === 'undefined' || values === null) return [];
    return Array.isArray(values) ? values : [values];
};

/**
 * Checks whether any of the given values is already present in a preference.
 *
 * @param {string} section
 * @param {string} key
 * @param {string} value
 * @return {boolean} true if at least one value is already present
 */
FILE.prefExists = function (section, key, value) {
    var prefValues;
    var i;

    if (!section || !key || !value) return false;
    prefValues = FILE.getPrefs(section, key) || [];
    for (i = 0; i < prefValues.length; i++) {
        if (prefValues[i] === value) return true;
    }
    return false;
};

/**
 * Checks whether a file can be opened relative to a WinIBW special directory.
 *
 * @param {string} theDirName - "BinDir" or "ProfD"
 * @param {string} relativePath
 * @return {boolean} true if the file exists and can be opened
 */
FILE.exists = function (theDirName, relativePath) {
    if (!theDirName || !relativePath) return false;

    var inputFile = utility.newFileInput();
    if (!inputFile.openSpecial(theDirName, relativePath)) return false;
    inputFile.close();
    return true;
};

/**
 * Checks whether the given script and/or file urls are already installed
 * (i.e. present in prefs.scriptLocations / prefs.fileLocations).
 *
 * @param {object} o - the installation object containing scriptLocation and fileLocation
 * @return {boolean} true if any of the given urls is already installed
 */
FILE.checkInstallation = function (o) {
    for (var section in o) {
        if (o.hasOwnProperty(section)) {
            for (var key in o[section]) {
                if (o[section].hasOwnProperty(key)) {
                    var values = FILE._forceArray(o[section][key]);
                    for (var i = 0; i < values.length; i++) {
                        if (!FILE.prefExists(section, key, values[i])) {
                            return false;
                        }
                    }
                }
            }
        }
    }
    return true;
};

/**
 * 
 * @param {FileInput} inputFile - the file input object to read from
 * @returns {string} the contents of the file as a string
 */
FILE.getContents = function (inputFile) {
    var contents = '';
    while (!inputFile.isEOF()) {
        contents += inputFile.readLine() + '\n';
    }
    return contents;
};

FILE.openPrefs = function () {
    var prefFile = utility.newFileInput();
    if (!prefFile.openSpecial('ProfD', '\\Prefs\\user_Prefs.txt')) {
        throw new Error('Failed to open user_Prefs.txt');
    }
    return prefFile;
};

/**
 * Retrieves preferences from the user_Prefs.txt file.
 * 
 * @param {string} section - the section name in the prefs file
 * @param {string} key - the key name within the section
 * @returns {Array|Object|undefined} the value(s) associated with the key, the entire section if key is not provided, or the entire prefs object if section is not provided
 */
FILE.getPrefs = function (section, key) {
    try {
        var prefFile = FILE.openPrefs();
    } catch (e) {
        Notify.error(e);
        return;
    }
    var prefs = {},
        line, parts, lineKey, value, keyParts, node, i;
    while (!prefFile.isEOF()) {
        line = prefFile.readLine();
        if (/^\s*(#|\/\/)/.test(line)) continue;
        parts = line.split('=');
        lineKey = __Trim(parts[0]);
        value = parts[1] ? __Trim(parts[1]) : '';
        if (!lineKey) continue;
        keyParts = lineKey.split('.');
        node = prefs;
        for (i = 0; i < keyParts.length - 1; i++) {
            if (typeof node[keyParts[i]] !== 'object' || node[keyParts[i]] === null) {
                node[keyParts[i]] = {};
            }
            node = node[keyParts[i]];
        }
        var lastKey = keyParts[keyParts.length - 1];
        if (node.hasOwnProperty(lastKey)) {
            node[lastKey].push(value);
        } else {
            node[lastKey] = [value];
        }
    }
    prefFile.close();
    if (!section) return prefs;
    if (!prefs.hasOwnProperty(section)) return undefined;
    if (!key) return prefs[section];
    return prefs[section].hasOwnProperty(key) ? prefs[section][key] : undefined;
};

/**
 * Appends a "section.key = value" line to the end of user_Prefs.txt.
 * @param {string} section
 * @param {string} key
 * @param {string} value
 * @return {boolean} true on success
 */
FILE.addPref = function (section, key, value) {
    if (!section || !key) {
        Notify.error('FILE.addPref: section and key are required');
        return false;
    }
    if (FILE.prefExists(section, key, value)) {
        return true;
    }
    var prefFile;
    try {
        prefFile = utility.newFileOutput();
    } catch (e) {
        Notify.error('FILE.addPref: Failed to create file output: ' + e);
        return false;
    }
    // default mode is append, so existing content is kept
    if (!prefFile.createSpecial('ProfD', FILE.PREFS_PATH)) {
        Notify.error('FILE.addPref: Failed to open user_Prefs.txt for writing');
        return false;
    }
    var ok = prefFile.writeLine(section + '.' + key + ' = ' + value);
    prefFile.close();
    return ok;
};

/**
 * Deletes a "section.key = value" line from user_Prefs.txt.
 * 
 * @param {string} section 
 * @param {string} key 
 * @param {string} value 
 * @returns {boolean} true on success
 */
FILE.deletePref = function (section, key, value) {
    if (!section || !key || typeof value === 'undefined' || value === null) {
        Notify.error('FILE.deletePref: section, key, and value are required');
        return false;
    }
    var prefFile;
    var lines = [];
    var found = false;
    try {
        prefFile = FILE.openPrefs();
    } catch (e) {
        Notify.error(e);
        return false;
    }

    while (!prefFile.isEOF()) {
        var line = prefFile.readLine();
        var equalsIndex = line.indexOf('=');
        var lineKey = equalsIndex < 0 ? '' : __Trim(line.substring(0, equalsIndex));
        var lineValue = equalsIndex < 0 ? '' : __Trim(line.substring(equalsIndex + 1));

        if ('*' === String(value) && lineKey === section + '.' + key) {
            found = true;
        } else if (lineKey === section + '.' + key && lineValue === String(value)) {
            found = true;
        } else {
            lines.push(line);
        }
    }
    prefFile.close();

    if (!found) return true;

    try {
        prefFile = utility.newFileOutput();
    } catch (e) {
        Notify.error('FILE.deletePref: Failed to create file output: ' + e);
        return false;
    }
    prefFile.setTruncate(true);
    if (!prefFile.createSpecial('ProfD', FILE.PREFS_PATH)) {
        Notify.error('FILE.deletePref: Failed to open user_Prefs.txt for writing');
        return false;
    }
    for (var i = 0; i < lines.length; i++) {
        if (!prefFile.writeLine(lines[i])) {
            prefFile.close();
            Notify.error('FILE.deletePref: Failed to write user_Prefs.txt');
            return false;
        }
    }
    prefFile.close();
    return true;

};

var WinIBWPlugins = typeof WinIBWPlugins === 'undefined' ? [] : WinIBWPlugins;

WinIBWPlugins.push({
    id: 'file',
    requires: [{ id: 'misc' }, { id: 'notify' }],
    isReady: function () {
        return typeof FILE !== 'undefined' && FILE !== null &&
            typeof FILE.openPrefs === 'function' &&
            typeof FILE.addPref === 'function' &&
            typeof FILE.exists === 'function' &&
            typeof FILE.deletePref === 'function';
    }
});