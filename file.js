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