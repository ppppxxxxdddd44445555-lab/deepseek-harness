window.__ModuleLoader__.load({ id: "@local/dsh-erp", factory(require) { const module = { exports: {} }; const exports = module.exports;
"use strict";
var __create = Object.create;
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __getProtoOf = Object.getPrototypeOf;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __commonJS = (cb, mod) => function __require() {
  try {
    return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
  } catch (e) {
    throw mod = 0, e;
  }
};
var __export = (target, all) => {
  for (var name in all)
    __defProp(target, name, { get: all[name], enumerable: true });
};
var __copyProps = (to, from, except, desc) => {
  if (from && typeof from === "object" || typeof from === "function") {
    for (let key of __getOwnPropNames(from))
      if (!__hasOwnProp.call(to, key) && key !== except)
        __defProp(to, key, { get: () => from[key], enumerable: !(desc = __getOwnPropDesc(from, key)) || desc.enumerable });
  }
  return to;
};
var __reExport = (target, mod, secondTarget) => (__copyProps(target, mod, "default"), secondTarget && __copyProps(secondTarget, mod, "default"));
var __toESM = (mod, isNodeMode, target) => (target = mod != null ? __create(__getProtoOf(mod)) : {}, __copyProps(
  // If the importer is in node compatibility mode or this is not an ESM
  // file that has been converted to a CommonJS file using a Babel-
  // compatible transform (i.e. "__esModule" has not been set), then set
  // "default" to the CommonJS "module.exports" for node compatibility.
  isNodeMode || !mod || !mod.__esModule ? __defProp(target, "default", { value: mod, enumerable: true }) : target,
  mod
));
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// ../../node_modules/.pnpm/jsbarcode@3.12.3/node_modules/jsbarcode/bin/barcodes/Barcode.js
var require_Barcode = __commonJS({
  "../../node_modules/.pnpm/jsbarcode@3.12.3/node_modules/jsbarcode/bin/barcodes/Barcode.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", {
      value: true
    });
    function _classCallCheck(instance, Constructor) {
      if (!(instance instanceof Constructor)) {
        throw new TypeError("Cannot call a class as a function");
      }
    }
    var Barcode = function Barcode2(data, options) {
      _classCallCheck(this, Barcode2);
      this.data = data;
      this.text = options.text || data;
      this.options = options;
    };
    exports.default = Barcode;
  }
});

// ../../node_modules/.pnpm/jsbarcode@3.12.3/node_modules/jsbarcode/bin/barcodes/CODE39/index.js
var require_CODE39 = __commonJS({
  "../../node_modules/.pnpm/jsbarcode@3.12.3/node_modules/jsbarcode/bin/barcodes/CODE39/index.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", {
      value: true
    });
    exports.CODE39 = void 0;
    var _createClass = /* @__PURE__ */ (function() {
      function defineProperties(target, props) {
        for (var i = 0; i < props.length; i++) {
          var descriptor = props[i];
          descriptor.enumerable = descriptor.enumerable || false;
          descriptor.configurable = true;
          if ("value" in descriptor) descriptor.writable = true;
          Object.defineProperty(target, descriptor.key, descriptor);
        }
      }
      return function(Constructor, protoProps, staticProps) {
        if (protoProps) defineProperties(Constructor.prototype, protoProps);
        if (staticProps) defineProperties(Constructor, staticProps);
        return Constructor;
      };
    })();
    var _Barcode2 = require_Barcode();
    var _Barcode3 = _interopRequireDefault(_Barcode2);
    function _interopRequireDefault(obj) {
      return obj && obj.__esModule ? obj : { default: obj };
    }
    function _classCallCheck(instance, Constructor) {
      if (!(instance instanceof Constructor)) {
        throw new TypeError("Cannot call a class as a function");
      }
    }
    function _possibleConstructorReturn(self, call) {
      if (!self) {
        throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
      }
      return call && (typeof call === "object" || typeof call === "function") ? call : self;
    }
    function _inherits(subClass, superClass) {
      if (typeof superClass !== "function" && superClass !== null) {
        throw new TypeError("Super expression must either be null or a function, not " + typeof superClass);
      }
      subClass.prototype = Object.create(superClass && superClass.prototype, { constructor: { value: subClass, enumerable: false, writable: true, configurable: true } });
      if (superClass) Object.setPrototypeOf ? Object.setPrototypeOf(subClass, superClass) : subClass.__proto__ = superClass;
    }
    var CODE39 = (function(_Barcode) {
      _inherits(CODE392, _Barcode);
      function CODE392(data, options) {
        _classCallCheck(this, CODE392);
        data = data.toUpperCase();
        if (options.mod43) {
          data += getCharacter(mod43checksum(data));
        }
        return _possibleConstructorReturn(this, (CODE392.__proto__ || Object.getPrototypeOf(CODE392)).call(this, data, options));
      }
      _createClass(CODE392, [{
        key: "encode",
        value: function encode() {
          var result = getEncoding("*");
          for (var i = 0; i < this.data.length; i++) {
            result += getEncoding(this.data[i]) + "0";
          }
          result += getEncoding("*");
          return {
            data: result,
            text: this.text
          };
        }
      }, {
        key: "valid",
        value: function valid() {
          return this.data.search(/^[0-9A-Z\-\.\ \$\/\+\%]+$/) !== -1;
        }
      }]);
      return CODE392;
    })(_Barcode3.default);
    var characters = ["0", "1", "2", "3", "4", "5", "6", "7", "8", "9", "A", "B", "C", "D", "E", "F", "G", "H", "I", "J", "K", "L", "M", "N", "O", "P", "Q", "R", "S", "T", "U", "V", "W", "X", "Y", "Z", "-", ".", " ", "$", "/", "+", "%", "*"];
    var encodings = [20957, 29783, 23639, 30485, 20951, 29813, 23669, 20855, 29789, 23645, 29975, 23831, 30533, 22295, 30149, 24005, 21623, 29981, 23837, 22301, 30023, 23879, 30545, 22343, 30161, 24017, 21959, 30065, 23921, 22385, 29015, 18263, 29141, 17879, 29045, 18293, 17783, 29021, 18269, 17477, 17489, 17681, 20753, 35770];
    function getEncoding(character) {
      return getBinary(characterValue(character));
    }
    function getBinary(characterValue2) {
      return encodings[characterValue2].toString(2);
    }
    function getCharacter(characterValue2) {
      return characters[characterValue2];
    }
    function characterValue(character) {
      return characters.indexOf(character);
    }
    function mod43checksum(data) {
      var checksum = 0;
      for (var i = 0; i < data.length; i++) {
        checksum += characterValue(data[i]);
      }
      checksum = checksum % 43;
      return checksum;
    }
    exports.CODE39 = CODE39;
  }
});

// ../../node_modules/.pnpm/jsbarcode@3.12.3/node_modules/jsbarcode/bin/barcodes/CODE128/constants.js
var require_constants = __commonJS({
  "../../node_modules/.pnpm/jsbarcode@3.12.3/node_modules/jsbarcode/bin/barcodes/CODE128/constants.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", {
      value: true
    });
    var _SET_BY_CODE;
    function _defineProperty(obj, key, value2) {
      if (key in obj) {
        Object.defineProperty(obj, key, { value: value2, enumerable: true, configurable: true, writable: true });
      } else {
        obj[key] = value2;
      }
      return obj;
    }
    var SET_A = exports.SET_A = 0;
    var SET_B = exports.SET_B = 1;
    var SET_C = exports.SET_C = 2;
    var SHIFT = exports.SHIFT = 98;
    var START_A = exports.START_A = 103;
    var START_B = exports.START_B = 104;
    var START_C = exports.START_C = 105;
    var MODULO = exports.MODULO = 103;
    var STOP = exports.STOP = 106;
    var FNC1 = exports.FNC1 = 207;
    var SET_BY_CODE = exports.SET_BY_CODE = (_SET_BY_CODE = {}, _defineProperty(_SET_BY_CODE, START_A, SET_A), _defineProperty(_SET_BY_CODE, START_B, SET_B), _defineProperty(_SET_BY_CODE, START_C, SET_C), _SET_BY_CODE);
    var SWAP = exports.SWAP = {
      101: SET_A,
      100: SET_B,
      99: SET_C
    };
    var A_START_CHAR = exports.A_START_CHAR = String.fromCharCode(208);
    var B_START_CHAR = exports.B_START_CHAR = String.fromCharCode(209);
    var C_START_CHAR = exports.C_START_CHAR = String.fromCharCode(210);
    var A_CHARS = exports.A_CHARS = "[\0-_È-Ï]";
    var B_CHARS = exports.B_CHARS = "[ -È-Ï]";
    var C_CHARS = exports.C_CHARS = "(Ï*[0-9]{2}Ï*)";
    var BARS = exports.BARS = [11011001100, 11001101100, 11001100110, 10010011e3, 10010001100, 10001001100, 10011001e3, 10011000100, 10001100100, 11001001e3, 11001000100, 11000100100, 10110011100, 10011011100, 10011001110, 10111001100, 10011101100, 10011100110, 11001110010, 11001011100, 11001001110, 11011100100, 11001110100, 11101101110, 11101001100, 11100101100, 11100100110, 11101100100, 11100110100, 11100110010, 11011011e3, 11011000110, 11000110110, 10100011e3, 10001011e3, 10001000110, 10110001e3, 10001101e3, 10001100010, 11010001e3, 11000101e3, 11000100010, 10110111e3, 10110001110, 10001101110, 10111011e3, 10111000110, 10001110110, 11101110110, 11010001110, 11000101110, 11011101e3, 11011100010, 11011101110, 11101011e3, 11101000110, 11100010110, 11101101e3, 11101100010, 11100011010, 11101111010, 11001000010, 11110001010, 1010011e4, 10100001100, 1001011e4, 10010000110, 10000101100, 10000100110, 1011001e4, 10110000100, 1001101e4, 10011000010, 10000110100, 10000110010, 11000010010, 1100101e4, 11110111010, 11000010100, 10001111010, 10100111100, 10010111100, 10010011110, 10111100100, 10011110100, 10011110010, 11110100100, 11110010100, 11110010010, 11011011110, 11011110110, 11110110110, 10101111e3, 10100011110, 10001011110, 10111101e3, 10111100010, 11110101e3, 11110100010, 10111011110, 10111101110, 11101011110, 11110101110, 11010000100, 1101001e4, 11010011100, 1100011101011];
  }
});

// ../../node_modules/.pnpm/jsbarcode@3.12.3/node_modules/jsbarcode/bin/barcodes/CODE128/CODE128.js
var require_CODE128 = __commonJS({
  "../../node_modules/.pnpm/jsbarcode@3.12.3/node_modules/jsbarcode/bin/barcodes/CODE128/CODE128.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", {
      value: true
    });
    var _createClass = /* @__PURE__ */ (function() {
      function defineProperties(target, props) {
        for (var i = 0; i < props.length; i++) {
          var descriptor = props[i];
          descriptor.enumerable = descriptor.enumerable || false;
          descriptor.configurable = true;
          if ("value" in descriptor) descriptor.writable = true;
          Object.defineProperty(target, descriptor.key, descriptor);
        }
      }
      return function(Constructor, protoProps, staticProps) {
        if (protoProps) defineProperties(Constructor.prototype, protoProps);
        if (staticProps) defineProperties(Constructor, staticProps);
        return Constructor;
      };
    })();
    var _Barcode2 = require_Barcode();
    var _Barcode3 = _interopRequireDefault(_Barcode2);
    var _constants = require_constants();
    function _interopRequireDefault(obj) {
      return obj && obj.__esModule ? obj : { default: obj };
    }
    function _classCallCheck(instance, Constructor) {
      if (!(instance instanceof Constructor)) {
        throw new TypeError("Cannot call a class as a function");
      }
    }
    function _possibleConstructorReturn(self, call) {
      if (!self) {
        throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
      }
      return call && (typeof call === "object" || typeof call === "function") ? call : self;
    }
    function _inherits(subClass, superClass) {
      if (typeof superClass !== "function" && superClass !== null) {
        throw new TypeError("Super expression must either be null or a function, not " + typeof superClass);
      }
      subClass.prototype = Object.create(superClass && superClass.prototype, { constructor: { value: subClass, enumerable: false, writable: true, configurable: true } });
      if (superClass) Object.setPrototypeOf ? Object.setPrototypeOf(subClass, superClass) : subClass.__proto__ = superClass;
    }
    var CODE128 = (function(_Barcode) {
      _inherits(CODE1282, _Barcode);
      function CODE1282(data, options) {
        _classCallCheck(this, CODE1282);
        var _this = _possibleConstructorReturn(this, (CODE1282.__proto__ || Object.getPrototypeOf(CODE1282)).call(this, data.substring(1), options));
        _this.bytes = data.split("").map(function(char) {
          return char.charCodeAt(0);
        });
        return _this;
      }
      _createClass(CODE1282, [{
        key: "valid",
        value: function valid() {
          return /^[\x00-\x7F\xC8-\xD3]+$/.test(this.data);
        }
        // The public encoding function
      }, {
        key: "encode",
        value: function encode() {
          var bytes = this.bytes;
          var startIndex = bytes.shift() - 105;
          var startSet = _constants.SET_BY_CODE[startIndex];
          if (startSet === void 0) {
            throw new RangeError("The encoding does not start with a start character.");
          }
          if (this.shouldEncodeAsEan128() === true) {
            bytes.unshift(_constants.FNC1);
          }
          var encodingResult = CODE1282.next(bytes, 1, startSet);
          return {
            text: this.text === this.data ? this.text.replace(/[^\x20-\x7E]/g, "") : this.text,
            data: (
              // Add the start bits
              CODE1282.getBar(startIndex) + // Add the encoded bits
              encodingResult.result + // Add the checksum
              CODE1282.getBar((encodingResult.checksum + startIndex) % _constants.MODULO) + // Add the end bits
              CODE1282.getBar(_constants.STOP)
            )
          };
        }
        // GS1-128/EAN-128
      }, {
        key: "shouldEncodeAsEan128",
        value: function shouldEncodeAsEan128() {
          var isEAN128 = this.options.ean128 || false;
          if (typeof isEAN128 === "string") {
            isEAN128 = isEAN128.toLowerCase() === "true";
          }
          return isEAN128;
        }
        // Get a bar symbol by index
      }], [{
        key: "getBar",
        value: function getBar(index) {
          return _constants.BARS[index] ? _constants.BARS[index].toString() : "";
        }
        // Correct an index by a set and shift it from the bytes array
      }, {
        key: "correctIndex",
        value: function correctIndex(bytes, set) {
          if (set === _constants.SET_A) {
            var charCode = bytes.shift();
            return charCode < 32 ? charCode + 64 : charCode - 32;
          } else if (set === _constants.SET_B) {
            return bytes.shift() - 32;
          } else {
            return (bytes.shift() - 48) * 10 + bytes.shift() - 48;
          }
        }
      }, {
        key: "next",
        value: function next(bytes, pos, set) {
          if (!bytes.length) {
            return { result: "", checksum: 0 };
          }
          var nextCode = void 0, index = void 0;
          if (bytes[0] >= 200) {
            index = bytes.shift() - 105;
            var nextSet = _constants.SWAP[index];
            if (nextSet !== void 0) {
              nextCode = CODE1282.next(bytes, pos + 1, nextSet);
            } else {
              if ((set === _constants.SET_A || set === _constants.SET_B) && index === _constants.SHIFT) {
                bytes[0] = set === _constants.SET_A ? bytes[0] > 95 ? bytes[0] - 96 : bytes[0] : bytes[0] < 32 ? bytes[0] + 96 : bytes[0];
              }
              nextCode = CODE1282.next(bytes, pos + 1, set);
            }
          } else {
            index = CODE1282.correctIndex(bytes, set);
            nextCode = CODE1282.next(bytes, pos + 1, set);
          }
          var enc = CODE1282.getBar(index);
          var weight = index * pos;
          return {
            result: enc + nextCode.result,
            checksum: weight + nextCode.checksum
          };
        }
      }]);
      return CODE1282;
    })(_Barcode3.default);
    exports.default = CODE128;
  }
});

// ../../node_modules/.pnpm/jsbarcode@3.12.3/node_modules/jsbarcode/bin/barcodes/CODE128/auto.js
var require_auto = __commonJS({
  "../../node_modules/.pnpm/jsbarcode@3.12.3/node_modules/jsbarcode/bin/barcodes/CODE128/auto.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", {
      value: true
    });
    var _constants = require_constants();
    var matchSetALength = function matchSetALength2(string) {
      return string.match(new RegExp("^" + _constants.A_CHARS + "*"))[0].length;
    };
    var matchSetBLength = function matchSetBLength2(string) {
      return string.match(new RegExp("^" + _constants.B_CHARS + "*"))[0].length;
    };
    var matchSetC = function matchSetC2(string) {
      return string.match(new RegExp("^" + _constants.C_CHARS + "*"))[0];
    };
    function autoSelectFromAB(string, isA) {
      var ranges = isA ? _constants.A_CHARS : _constants.B_CHARS;
      var untilC = string.match(new RegExp("^(" + ranges + "+?)(([0-9]{2}){2,})([^0-9]|$)"));
      if (untilC) {
        return untilC[1] + String.fromCharCode(204) + autoSelectFromC(string.substring(untilC[1].length));
      }
      var chars = string.match(new RegExp("^" + ranges + "+"))[0];
      if (chars.length === string.length) {
        return string;
      }
      return chars + String.fromCharCode(isA ? 205 : 206) + autoSelectFromAB(string.substring(chars.length), !isA);
    }
    function autoSelectFromC(string) {
      var cMatch = matchSetC(string);
      var length = cMatch.length;
      if (length === string.length) {
        return string;
      }
      string = string.substring(length);
      var isA = matchSetALength(string) >= matchSetBLength(string);
      return cMatch + String.fromCharCode(isA ? 206 : 205) + autoSelectFromAB(string, isA);
    }
    exports.default = function(string) {
      var newString = void 0;
      var cLength = matchSetC(string).length;
      if (cLength >= 2) {
        newString = _constants.C_START_CHAR + autoSelectFromC(string);
      } else {
        var isA = matchSetALength(string) > matchSetBLength(string);
        newString = (isA ? _constants.A_START_CHAR : _constants.B_START_CHAR) + autoSelectFromAB(string, isA);
      }
      return newString.replace(
        /[\xCD\xCE]([^])[\xCD\xCE]/,
        // Any sequence between 205 and 206 characters
        function(match, char) {
          return String.fromCharCode(203) + char;
        }
      );
    };
  }
});

// ../../node_modules/.pnpm/jsbarcode@3.12.3/node_modules/jsbarcode/bin/barcodes/CODE128/CODE128_AUTO.js
var require_CODE128_AUTO = __commonJS({
  "../../node_modules/.pnpm/jsbarcode@3.12.3/node_modules/jsbarcode/bin/barcodes/CODE128/CODE128_AUTO.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", {
      value: true
    });
    var _CODE2 = require_CODE128();
    var _CODE3 = _interopRequireDefault(_CODE2);
    var _auto = require_auto();
    var _auto2 = _interopRequireDefault(_auto);
    function _interopRequireDefault(obj) {
      return obj && obj.__esModule ? obj : { default: obj };
    }
    function _classCallCheck(instance, Constructor) {
      if (!(instance instanceof Constructor)) {
        throw new TypeError("Cannot call a class as a function");
      }
    }
    function _possibleConstructorReturn(self, call) {
      if (!self) {
        throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
      }
      return call && (typeof call === "object" || typeof call === "function") ? call : self;
    }
    function _inherits(subClass, superClass) {
      if (typeof superClass !== "function" && superClass !== null) {
        throw new TypeError("Super expression must either be null or a function, not " + typeof superClass);
      }
      subClass.prototype = Object.create(superClass && superClass.prototype, { constructor: { value: subClass, enumerable: false, writable: true, configurable: true } });
      if (superClass) Object.setPrototypeOf ? Object.setPrototypeOf(subClass, superClass) : subClass.__proto__ = superClass;
    }
    var CODE128AUTO = (function(_CODE) {
      _inherits(CODE128AUTO2, _CODE);
      function CODE128AUTO2(data, options) {
        _classCallCheck(this, CODE128AUTO2);
        if (/^[\x00-\x7F\xC8-\xD3]+$/.test(data)) {
          var _this = _possibleConstructorReturn(this, (CODE128AUTO2.__proto__ || Object.getPrototypeOf(CODE128AUTO2)).call(this, (0, _auto2.default)(data), options));
        } else {
          var _this = _possibleConstructorReturn(this, (CODE128AUTO2.__proto__ || Object.getPrototypeOf(CODE128AUTO2)).call(this, data, options));
        }
        return _possibleConstructorReturn(_this);
      }
      return CODE128AUTO2;
    })(_CODE3.default);
    exports.default = CODE128AUTO;
  }
});

// ../../node_modules/.pnpm/jsbarcode@3.12.3/node_modules/jsbarcode/bin/barcodes/CODE128/CODE128A.js
var require_CODE128A = __commonJS({
  "../../node_modules/.pnpm/jsbarcode@3.12.3/node_modules/jsbarcode/bin/barcodes/CODE128/CODE128A.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", {
      value: true
    });
    var _createClass = /* @__PURE__ */ (function() {
      function defineProperties(target, props) {
        for (var i = 0; i < props.length; i++) {
          var descriptor = props[i];
          descriptor.enumerable = descriptor.enumerable || false;
          descriptor.configurable = true;
          if ("value" in descriptor) descriptor.writable = true;
          Object.defineProperty(target, descriptor.key, descriptor);
        }
      }
      return function(Constructor, protoProps, staticProps) {
        if (protoProps) defineProperties(Constructor.prototype, protoProps);
        if (staticProps) defineProperties(Constructor, staticProps);
        return Constructor;
      };
    })();
    var _CODE2 = require_CODE128();
    var _CODE3 = _interopRequireDefault(_CODE2);
    var _constants = require_constants();
    function _interopRequireDefault(obj) {
      return obj && obj.__esModule ? obj : { default: obj };
    }
    function _classCallCheck(instance, Constructor) {
      if (!(instance instanceof Constructor)) {
        throw new TypeError("Cannot call a class as a function");
      }
    }
    function _possibleConstructorReturn(self, call) {
      if (!self) {
        throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
      }
      return call && (typeof call === "object" || typeof call === "function") ? call : self;
    }
    function _inherits(subClass, superClass) {
      if (typeof superClass !== "function" && superClass !== null) {
        throw new TypeError("Super expression must either be null or a function, not " + typeof superClass);
      }
      subClass.prototype = Object.create(superClass && superClass.prototype, { constructor: { value: subClass, enumerable: false, writable: true, configurable: true } });
      if (superClass) Object.setPrototypeOf ? Object.setPrototypeOf(subClass, superClass) : subClass.__proto__ = superClass;
    }
    var CODE128A = (function(_CODE) {
      _inherits(CODE128A2, _CODE);
      function CODE128A2(string, options) {
        _classCallCheck(this, CODE128A2);
        return _possibleConstructorReturn(this, (CODE128A2.__proto__ || Object.getPrototypeOf(CODE128A2)).call(this, _constants.A_START_CHAR + string, options));
      }
      _createClass(CODE128A2, [{
        key: "valid",
        value: function valid() {
          return new RegExp("^" + _constants.A_CHARS + "+$").test(this.data);
        }
      }]);
      return CODE128A2;
    })(_CODE3.default);
    exports.default = CODE128A;
  }
});

// ../../node_modules/.pnpm/jsbarcode@3.12.3/node_modules/jsbarcode/bin/barcodes/CODE128/CODE128B.js
var require_CODE128B = __commonJS({
  "../../node_modules/.pnpm/jsbarcode@3.12.3/node_modules/jsbarcode/bin/barcodes/CODE128/CODE128B.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", {
      value: true
    });
    var _createClass = /* @__PURE__ */ (function() {
      function defineProperties(target, props) {
        for (var i = 0; i < props.length; i++) {
          var descriptor = props[i];
          descriptor.enumerable = descriptor.enumerable || false;
          descriptor.configurable = true;
          if ("value" in descriptor) descriptor.writable = true;
          Object.defineProperty(target, descriptor.key, descriptor);
        }
      }
      return function(Constructor, protoProps, staticProps) {
        if (protoProps) defineProperties(Constructor.prototype, protoProps);
        if (staticProps) defineProperties(Constructor, staticProps);
        return Constructor;
      };
    })();
    var _CODE2 = require_CODE128();
    var _CODE3 = _interopRequireDefault(_CODE2);
    var _constants = require_constants();
    function _interopRequireDefault(obj) {
      return obj && obj.__esModule ? obj : { default: obj };
    }
    function _classCallCheck(instance, Constructor) {
      if (!(instance instanceof Constructor)) {
        throw new TypeError("Cannot call a class as a function");
      }
    }
    function _possibleConstructorReturn(self, call) {
      if (!self) {
        throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
      }
      return call && (typeof call === "object" || typeof call === "function") ? call : self;
    }
    function _inherits(subClass, superClass) {
      if (typeof superClass !== "function" && superClass !== null) {
        throw new TypeError("Super expression must either be null or a function, not " + typeof superClass);
      }
      subClass.prototype = Object.create(superClass && superClass.prototype, { constructor: { value: subClass, enumerable: false, writable: true, configurable: true } });
      if (superClass) Object.setPrototypeOf ? Object.setPrototypeOf(subClass, superClass) : subClass.__proto__ = superClass;
    }
    var CODE128B = (function(_CODE) {
      _inherits(CODE128B2, _CODE);
      function CODE128B2(string, options) {
        _classCallCheck(this, CODE128B2);
        return _possibleConstructorReturn(this, (CODE128B2.__proto__ || Object.getPrototypeOf(CODE128B2)).call(this, _constants.B_START_CHAR + string, options));
      }
      _createClass(CODE128B2, [{
        key: "valid",
        value: function valid() {
          return new RegExp("^" + _constants.B_CHARS + "+$").test(this.data);
        }
      }]);
      return CODE128B2;
    })(_CODE3.default);
    exports.default = CODE128B;
  }
});

// ../../node_modules/.pnpm/jsbarcode@3.12.3/node_modules/jsbarcode/bin/barcodes/CODE128/CODE128C.js
var require_CODE128C = __commonJS({
  "../../node_modules/.pnpm/jsbarcode@3.12.3/node_modules/jsbarcode/bin/barcodes/CODE128/CODE128C.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", {
      value: true
    });
    var _createClass = /* @__PURE__ */ (function() {
      function defineProperties(target, props) {
        for (var i = 0; i < props.length; i++) {
          var descriptor = props[i];
          descriptor.enumerable = descriptor.enumerable || false;
          descriptor.configurable = true;
          if ("value" in descriptor) descriptor.writable = true;
          Object.defineProperty(target, descriptor.key, descriptor);
        }
      }
      return function(Constructor, protoProps, staticProps) {
        if (protoProps) defineProperties(Constructor.prototype, protoProps);
        if (staticProps) defineProperties(Constructor, staticProps);
        return Constructor;
      };
    })();
    var _CODE2 = require_CODE128();
    var _CODE3 = _interopRequireDefault(_CODE2);
    var _constants = require_constants();
    function _interopRequireDefault(obj) {
      return obj && obj.__esModule ? obj : { default: obj };
    }
    function _classCallCheck(instance, Constructor) {
      if (!(instance instanceof Constructor)) {
        throw new TypeError("Cannot call a class as a function");
      }
    }
    function _possibleConstructorReturn(self, call) {
      if (!self) {
        throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
      }
      return call && (typeof call === "object" || typeof call === "function") ? call : self;
    }
    function _inherits(subClass, superClass) {
      if (typeof superClass !== "function" && superClass !== null) {
        throw new TypeError("Super expression must either be null or a function, not " + typeof superClass);
      }
      subClass.prototype = Object.create(superClass && superClass.prototype, { constructor: { value: subClass, enumerable: false, writable: true, configurable: true } });
      if (superClass) Object.setPrototypeOf ? Object.setPrototypeOf(subClass, superClass) : subClass.__proto__ = superClass;
    }
    var CODE128C = (function(_CODE) {
      _inherits(CODE128C2, _CODE);
      function CODE128C2(string, options) {
        _classCallCheck(this, CODE128C2);
        return _possibleConstructorReturn(this, (CODE128C2.__proto__ || Object.getPrototypeOf(CODE128C2)).call(this, _constants.C_START_CHAR + string, options));
      }
      _createClass(CODE128C2, [{
        key: "valid",
        value: function valid() {
          return new RegExp("^" + _constants.C_CHARS + "+$").test(this.data);
        }
      }]);
      return CODE128C2;
    })(_CODE3.default);
    exports.default = CODE128C;
  }
});

// ../../node_modules/.pnpm/jsbarcode@3.12.3/node_modules/jsbarcode/bin/barcodes/CODE128/index.js
var require_CODE1282 = __commonJS({
  "../../node_modules/.pnpm/jsbarcode@3.12.3/node_modules/jsbarcode/bin/barcodes/CODE128/index.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", {
      value: true
    });
    exports.CODE128C = exports.CODE128B = exports.CODE128A = exports.CODE128 = void 0;
    var _CODE128_AUTO = require_CODE128_AUTO();
    var _CODE128_AUTO2 = _interopRequireDefault(_CODE128_AUTO);
    var _CODE128A = require_CODE128A();
    var _CODE128A2 = _interopRequireDefault(_CODE128A);
    var _CODE128B = require_CODE128B();
    var _CODE128B2 = _interopRequireDefault(_CODE128B);
    var _CODE128C = require_CODE128C();
    var _CODE128C2 = _interopRequireDefault(_CODE128C);
    function _interopRequireDefault(obj) {
      return obj && obj.__esModule ? obj : { default: obj };
    }
    exports.CODE128 = _CODE128_AUTO2.default;
    exports.CODE128A = _CODE128A2.default;
    exports.CODE128B = _CODE128B2.default;
    exports.CODE128C = _CODE128C2.default;
  }
});

// ../../node_modules/.pnpm/jsbarcode@3.12.3/node_modules/jsbarcode/bin/barcodes/EAN_UPC/constants.js
var require_constants2 = __commonJS({
  "../../node_modules/.pnpm/jsbarcode@3.12.3/node_modules/jsbarcode/bin/barcodes/EAN_UPC/constants.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", {
      value: true
    });
    var SIDE_BIN = exports.SIDE_BIN = "101";
    var MIDDLE_BIN = exports.MIDDLE_BIN = "01010";
    var BINARIES = exports.BINARIES = {
      "L": [
        // The L (left) type of encoding
        "0001101",
        "0011001",
        "0010011",
        "0111101",
        "0100011",
        "0110001",
        "0101111",
        "0111011",
        "0110111",
        "0001011"
      ],
      "G": [
        // The G type of encoding
        "0100111",
        "0110011",
        "0011011",
        "0100001",
        "0011101",
        "0111001",
        "0000101",
        "0010001",
        "0001001",
        "0010111"
      ],
      "R": [
        // The R (right) type of encoding
        "1110010",
        "1100110",
        "1101100",
        "1000010",
        "1011100",
        "1001110",
        "1010000",
        "1000100",
        "1001000",
        "1110100"
      ],
      "O": [
        // The O (odd) encoding for UPC-E
        "0001101",
        "0011001",
        "0010011",
        "0111101",
        "0100011",
        "0110001",
        "0101111",
        "0111011",
        "0110111",
        "0001011"
      ],
      "E": [
        // The E (even) encoding for UPC-E
        "0100111",
        "0110011",
        "0011011",
        "0100001",
        "0011101",
        "0111001",
        "0000101",
        "0010001",
        "0001001",
        "0010111"
      ]
    };
    var EAN2_STRUCTURE = exports.EAN2_STRUCTURE = ["LL", "LG", "GL", "GG"];
    var EAN5_STRUCTURE = exports.EAN5_STRUCTURE = ["GGLLL", "GLGLL", "GLLGL", "GLLLG", "LGGLL", "LLGGL", "LLLGG", "LGLGL", "LGLLG", "LLGLG"];
    var EAN13_STRUCTURE = exports.EAN13_STRUCTURE = ["LLLLLL", "LLGLGG", "LLGGLG", "LLGGGL", "LGLLGG", "LGGLLG", "LGGGLL", "LGLGLG", "LGLGGL", "LGGLGL"];
  }
});

// ../../node_modules/.pnpm/jsbarcode@3.12.3/node_modules/jsbarcode/bin/barcodes/EAN_UPC/encoder.js
var require_encoder = __commonJS({
  "../../node_modules/.pnpm/jsbarcode@3.12.3/node_modules/jsbarcode/bin/barcodes/EAN_UPC/encoder.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", {
      value: true
    });
    var _constants = require_constants2();
    var encode = function encode2(data, structure, separator) {
      var encoded = data.split("").map(function(val, idx) {
        return _constants.BINARIES[structure[idx]];
      }).map(function(val, idx) {
        return val ? val[data[idx]] : "";
      });
      if (separator) {
        var last = data.length - 1;
        encoded = encoded.map(function(val, idx) {
          return idx < last ? val + separator : val;
        });
      }
      return encoded.join("");
    };
    exports.default = encode;
  }
});

// ../../node_modules/.pnpm/jsbarcode@3.12.3/node_modules/jsbarcode/bin/barcodes/EAN_UPC/EAN.js
var require_EAN = __commonJS({
  "../../node_modules/.pnpm/jsbarcode@3.12.3/node_modules/jsbarcode/bin/barcodes/EAN_UPC/EAN.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", {
      value: true
    });
    var _createClass = /* @__PURE__ */ (function() {
      function defineProperties(target, props) {
        for (var i = 0; i < props.length; i++) {
          var descriptor = props[i];
          descriptor.enumerable = descriptor.enumerable || false;
          descriptor.configurable = true;
          if ("value" in descriptor) descriptor.writable = true;
          Object.defineProperty(target, descriptor.key, descriptor);
        }
      }
      return function(Constructor, protoProps, staticProps) {
        if (protoProps) defineProperties(Constructor.prototype, protoProps);
        if (staticProps) defineProperties(Constructor, staticProps);
        return Constructor;
      };
    })();
    var _constants = require_constants2();
    var _encoder = require_encoder();
    var _encoder2 = _interopRequireDefault(_encoder);
    var _Barcode2 = require_Barcode();
    var _Barcode3 = _interopRequireDefault(_Barcode2);
    function _interopRequireDefault(obj) {
      return obj && obj.__esModule ? obj : { default: obj };
    }
    function _classCallCheck(instance, Constructor) {
      if (!(instance instanceof Constructor)) {
        throw new TypeError("Cannot call a class as a function");
      }
    }
    function _possibleConstructorReturn(self, call) {
      if (!self) {
        throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
      }
      return call && (typeof call === "object" || typeof call === "function") ? call : self;
    }
    function _inherits(subClass, superClass) {
      if (typeof superClass !== "function" && superClass !== null) {
        throw new TypeError("Super expression must either be null or a function, not " + typeof superClass);
      }
      subClass.prototype = Object.create(superClass && superClass.prototype, { constructor: { value: subClass, enumerable: false, writable: true, configurable: true } });
      if (superClass) Object.setPrototypeOf ? Object.setPrototypeOf(subClass, superClass) : subClass.__proto__ = superClass;
    }
    var EAN = (function(_Barcode) {
      _inherits(EAN2, _Barcode);
      function EAN2(data, options) {
        _classCallCheck(this, EAN2);
        var _this = _possibleConstructorReturn(this, (EAN2.__proto__ || Object.getPrototypeOf(EAN2)).call(this, data, options));
        _this.fontSize = !options.flat && options.fontSize > options.width * 10 ? options.width * 10 : options.fontSize;
        _this.guardHeight = options.height + _this.fontSize / 2 + options.textMargin;
        return _this;
      }
      _createClass(EAN2, [{
        key: "encode",
        value: function encode() {
          return this.options.flat ? this.encodeFlat() : this.encodeGuarded();
        }
      }, {
        key: "leftText",
        value: function leftText(from, to) {
          return this.text.substr(from, to);
        }
      }, {
        key: "leftEncode",
        value: function leftEncode(data, structure) {
          return (0, _encoder2.default)(data, structure);
        }
      }, {
        key: "rightText",
        value: function rightText(from, to) {
          return this.text.substr(from, to);
        }
      }, {
        key: "rightEncode",
        value: function rightEncode(data, structure) {
          return (0, _encoder2.default)(data, structure);
        }
      }, {
        key: "encodeGuarded",
        value: function encodeGuarded() {
          var textOptions = { fontSize: this.fontSize };
          var guardOptions = { height: this.guardHeight };
          return [{ data: _constants.SIDE_BIN, options: guardOptions }, { data: this.leftEncode(), text: this.leftText(), options: textOptions }, { data: _constants.MIDDLE_BIN, options: guardOptions }, { data: this.rightEncode(), text: this.rightText(), options: textOptions }, { data: _constants.SIDE_BIN, options: guardOptions }];
        }
      }, {
        key: "encodeFlat",
        value: function encodeFlat() {
          var data = [_constants.SIDE_BIN, this.leftEncode(), _constants.MIDDLE_BIN, this.rightEncode(), _constants.SIDE_BIN];
          return {
            data: data.join(""),
            text: this.text
          };
        }
      }]);
      return EAN2;
    })(_Barcode3.default);
    exports.default = EAN;
  }
});

// ../../node_modules/.pnpm/jsbarcode@3.12.3/node_modules/jsbarcode/bin/barcodes/EAN_UPC/EAN13.js
var require_EAN13 = __commonJS({
  "../../node_modules/.pnpm/jsbarcode@3.12.3/node_modules/jsbarcode/bin/barcodes/EAN_UPC/EAN13.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", {
      value: true
    });
    var _createClass = /* @__PURE__ */ (function() {
      function defineProperties(target, props) {
        for (var i = 0; i < props.length; i++) {
          var descriptor = props[i];
          descriptor.enumerable = descriptor.enumerable || false;
          descriptor.configurable = true;
          if ("value" in descriptor) descriptor.writable = true;
          Object.defineProperty(target, descriptor.key, descriptor);
        }
      }
      return function(Constructor, protoProps, staticProps) {
        if (protoProps) defineProperties(Constructor.prototype, protoProps);
        if (staticProps) defineProperties(Constructor, staticProps);
        return Constructor;
      };
    })();
    var _get = function get(object, property, receiver) {
      if (object === null) object = Function.prototype;
      var desc = Object.getOwnPropertyDescriptor(object, property);
      if (desc === void 0) {
        var parent = Object.getPrototypeOf(object);
        if (parent === null) {
          return void 0;
        } else {
          return get(parent, property, receiver);
        }
      } else if ("value" in desc) {
        return desc.value;
      } else {
        var getter = desc.get;
        if (getter === void 0) {
          return void 0;
        }
        return getter.call(receiver);
      }
    };
    var _constants = require_constants2();
    var _EAN2 = require_EAN();
    var _EAN3 = _interopRequireDefault(_EAN2);
    function _interopRequireDefault(obj) {
      return obj && obj.__esModule ? obj : { default: obj };
    }
    function _classCallCheck(instance, Constructor) {
      if (!(instance instanceof Constructor)) {
        throw new TypeError("Cannot call a class as a function");
      }
    }
    function _possibleConstructorReturn(self, call) {
      if (!self) {
        throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
      }
      return call && (typeof call === "object" || typeof call === "function") ? call : self;
    }
    function _inherits(subClass, superClass) {
      if (typeof superClass !== "function" && superClass !== null) {
        throw new TypeError("Super expression must either be null or a function, not " + typeof superClass);
      }
      subClass.prototype = Object.create(superClass && superClass.prototype, { constructor: { value: subClass, enumerable: false, writable: true, configurable: true } });
      if (superClass) Object.setPrototypeOf ? Object.setPrototypeOf(subClass, superClass) : subClass.__proto__ = superClass;
    }
    var checksum = function checksum2(number2) {
      var res = number2.substr(0, 12).split("").map(function(n) {
        return +n;
      }).reduce(function(sum, a, idx) {
        return idx % 2 ? sum + a * 3 : sum + a;
      }, 0);
      return (10 - res % 10) % 10;
    };
    var EAN13 = (function(_EAN) {
      _inherits(EAN132, _EAN);
      function EAN132(data, options) {
        _classCallCheck(this, EAN132);
        if (data.search(/^[0-9]{12}$/) !== -1) {
          data += checksum(data);
        }
        var _this = _possibleConstructorReturn(this, (EAN132.__proto__ || Object.getPrototypeOf(EAN132)).call(this, data, options));
        _this.lastChar = options.lastChar;
        return _this;
      }
      _createClass(EAN132, [{
        key: "valid",
        value: function valid() {
          return this.data.search(/^[0-9]{13}$/) !== -1 && +this.data[12] === checksum(this.data);
        }
      }, {
        key: "leftText",
        value: function leftText() {
          return _get(EAN132.prototype.__proto__ || Object.getPrototypeOf(EAN132.prototype), "leftText", this).call(this, 1, 6);
        }
      }, {
        key: "leftEncode",
        value: function leftEncode() {
          var data = this.data.substr(1, 6);
          var structure = _constants.EAN13_STRUCTURE[this.data[0]];
          return _get(EAN132.prototype.__proto__ || Object.getPrototypeOf(EAN132.prototype), "leftEncode", this).call(this, data, structure);
        }
      }, {
        key: "rightText",
        value: function rightText() {
          return _get(EAN132.prototype.__proto__ || Object.getPrototypeOf(EAN132.prototype), "rightText", this).call(this, 7, 6);
        }
      }, {
        key: "rightEncode",
        value: function rightEncode() {
          var data = this.data.substr(7, 6);
          return _get(EAN132.prototype.__proto__ || Object.getPrototypeOf(EAN132.prototype), "rightEncode", this).call(this, data, "RRRRRR");
        }
        // The "standard" way of printing EAN13 barcodes with guard bars
      }, {
        key: "encodeGuarded",
        value: function encodeGuarded() {
          var data = _get(EAN132.prototype.__proto__ || Object.getPrototypeOf(EAN132.prototype), "encodeGuarded", this).call(this);
          if (this.options.displayValue) {
            data.unshift({
              data: "000000000000",
              text: this.text.substr(0, 1),
              options: { textAlign: "left", fontSize: this.fontSize }
            });
            if (this.options.lastChar) {
              data.push({
                data: "00"
              });
              data.push({
                data: "00000",
                text: this.options.lastChar,
                options: { fontSize: this.fontSize }
              });
            }
          }
          return data;
        }
      }]);
      return EAN132;
    })(_EAN3.default);
    exports.default = EAN13;
  }
});

// ../../node_modules/.pnpm/jsbarcode@3.12.3/node_modules/jsbarcode/bin/barcodes/EAN_UPC/EAN8.js
var require_EAN8 = __commonJS({
  "../../node_modules/.pnpm/jsbarcode@3.12.3/node_modules/jsbarcode/bin/barcodes/EAN_UPC/EAN8.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", {
      value: true
    });
    var _createClass = /* @__PURE__ */ (function() {
      function defineProperties(target, props) {
        for (var i = 0; i < props.length; i++) {
          var descriptor = props[i];
          descriptor.enumerable = descriptor.enumerable || false;
          descriptor.configurable = true;
          if ("value" in descriptor) descriptor.writable = true;
          Object.defineProperty(target, descriptor.key, descriptor);
        }
      }
      return function(Constructor, protoProps, staticProps) {
        if (protoProps) defineProperties(Constructor.prototype, protoProps);
        if (staticProps) defineProperties(Constructor, staticProps);
        return Constructor;
      };
    })();
    var _get = function get(object, property, receiver) {
      if (object === null) object = Function.prototype;
      var desc = Object.getOwnPropertyDescriptor(object, property);
      if (desc === void 0) {
        var parent = Object.getPrototypeOf(object);
        if (parent === null) {
          return void 0;
        } else {
          return get(parent, property, receiver);
        }
      } else if ("value" in desc) {
        return desc.value;
      } else {
        var getter = desc.get;
        if (getter === void 0) {
          return void 0;
        }
        return getter.call(receiver);
      }
    };
    var _EAN2 = require_EAN();
    var _EAN3 = _interopRequireDefault(_EAN2);
    function _interopRequireDefault(obj) {
      return obj && obj.__esModule ? obj : { default: obj };
    }
    function _classCallCheck(instance, Constructor) {
      if (!(instance instanceof Constructor)) {
        throw new TypeError("Cannot call a class as a function");
      }
    }
    function _possibleConstructorReturn(self, call) {
      if (!self) {
        throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
      }
      return call && (typeof call === "object" || typeof call === "function") ? call : self;
    }
    function _inherits(subClass, superClass) {
      if (typeof superClass !== "function" && superClass !== null) {
        throw new TypeError("Super expression must either be null or a function, not " + typeof superClass);
      }
      subClass.prototype = Object.create(superClass && superClass.prototype, { constructor: { value: subClass, enumerable: false, writable: true, configurable: true } });
      if (superClass) Object.setPrototypeOf ? Object.setPrototypeOf(subClass, superClass) : subClass.__proto__ = superClass;
    }
    var checksum = function checksum2(number2) {
      var res = number2.substr(0, 7).split("").map(function(n) {
        return +n;
      }).reduce(function(sum, a, idx) {
        return idx % 2 ? sum + a : sum + a * 3;
      }, 0);
      return (10 - res % 10) % 10;
    };
    var EAN8 = (function(_EAN) {
      _inherits(EAN82, _EAN);
      function EAN82(data, options) {
        _classCallCheck(this, EAN82);
        if (data.search(/^[0-9]{7}$/) !== -1) {
          data += checksum(data);
        }
        return _possibleConstructorReturn(this, (EAN82.__proto__ || Object.getPrototypeOf(EAN82)).call(this, data, options));
      }
      _createClass(EAN82, [{
        key: "valid",
        value: function valid() {
          return this.data.search(/^[0-9]{8}$/) !== -1 && +this.data[7] === checksum(this.data);
        }
      }, {
        key: "leftText",
        value: function leftText() {
          return _get(EAN82.prototype.__proto__ || Object.getPrototypeOf(EAN82.prototype), "leftText", this).call(this, 0, 4);
        }
      }, {
        key: "leftEncode",
        value: function leftEncode() {
          var data = this.data.substr(0, 4);
          return _get(EAN82.prototype.__proto__ || Object.getPrototypeOf(EAN82.prototype), "leftEncode", this).call(this, data, "LLLL");
        }
      }, {
        key: "rightText",
        value: function rightText() {
          return _get(EAN82.prototype.__proto__ || Object.getPrototypeOf(EAN82.prototype), "rightText", this).call(this, 4, 4);
        }
      }, {
        key: "rightEncode",
        value: function rightEncode() {
          var data = this.data.substr(4, 4);
          return _get(EAN82.prototype.__proto__ || Object.getPrototypeOf(EAN82.prototype), "rightEncode", this).call(this, data, "RRRR");
        }
      }]);
      return EAN82;
    })(_EAN3.default);
    exports.default = EAN8;
  }
});

// ../../node_modules/.pnpm/jsbarcode@3.12.3/node_modules/jsbarcode/bin/barcodes/EAN_UPC/EAN5.js
var require_EAN5 = __commonJS({
  "../../node_modules/.pnpm/jsbarcode@3.12.3/node_modules/jsbarcode/bin/barcodes/EAN_UPC/EAN5.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", {
      value: true
    });
    var _createClass = /* @__PURE__ */ (function() {
      function defineProperties(target, props) {
        for (var i = 0; i < props.length; i++) {
          var descriptor = props[i];
          descriptor.enumerable = descriptor.enumerable || false;
          descriptor.configurable = true;
          if ("value" in descriptor) descriptor.writable = true;
          Object.defineProperty(target, descriptor.key, descriptor);
        }
      }
      return function(Constructor, protoProps, staticProps) {
        if (protoProps) defineProperties(Constructor.prototype, protoProps);
        if (staticProps) defineProperties(Constructor, staticProps);
        return Constructor;
      };
    })();
    var _constants = require_constants2();
    var _encoder = require_encoder();
    var _encoder2 = _interopRequireDefault(_encoder);
    var _Barcode2 = require_Barcode();
    var _Barcode3 = _interopRequireDefault(_Barcode2);
    function _interopRequireDefault(obj) {
      return obj && obj.__esModule ? obj : { default: obj };
    }
    function _classCallCheck(instance, Constructor) {
      if (!(instance instanceof Constructor)) {
        throw new TypeError("Cannot call a class as a function");
      }
    }
    function _possibleConstructorReturn(self, call) {
      if (!self) {
        throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
      }
      return call && (typeof call === "object" || typeof call === "function") ? call : self;
    }
    function _inherits(subClass, superClass) {
      if (typeof superClass !== "function" && superClass !== null) {
        throw new TypeError("Super expression must either be null or a function, not " + typeof superClass);
      }
      subClass.prototype = Object.create(superClass && superClass.prototype, { constructor: { value: subClass, enumerable: false, writable: true, configurable: true } });
      if (superClass) Object.setPrototypeOf ? Object.setPrototypeOf(subClass, superClass) : subClass.__proto__ = superClass;
    }
    var checksum = function checksum2(data) {
      var result = data.split("").map(function(n) {
        return +n;
      }).reduce(function(sum, a, idx) {
        return idx % 2 ? sum + a * 9 : sum + a * 3;
      }, 0);
      return result % 10;
    };
    var EAN5 = (function(_Barcode) {
      _inherits(EAN52, _Barcode);
      function EAN52(data, options) {
        _classCallCheck(this, EAN52);
        return _possibleConstructorReturn(this, (EAN52.__proto__ || Object.getPrototypeOf(EAN52)).call(this, data, options));
      }
      _createClass(EAN52, [{
        key: "valid",
        value: function valid() {
          return this.data.search(/^[0-9]{5}$/) !== -1;
        }
      }, {
        key: "encode",
        value: function encode() {
          var structure = _constants.EAN5_STRUCTURE[checksum(this.data)];
          return {
            data: "1011" + (0, _encoder2.default)(this.data, structure, "01"),
            text: this.text
          };
        }
      }]);
      return EAN52;
    })(_Barcode3.default);
    exports.default = EAN5;
  }
});

// ../../node_modules/.pnpm/jsbarcode@3.12.3/node_modules/jsbarcode/bin/barcodes/EAN_UPC/EAN2.js
var require_EAN2 = __commonJS({
  "../../node_modules/.pnpm/jsbarcode@3.12.3/node_modules/jsbarcode/bin/barcodes/EAN_UPC/EAN2.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", {
      value: true
    });
    var _createClass = /* @__PURE__ */ (function() {
      function defineProperties(target, props) {
        for (var i = 0; i < props.length; i++) {
          var descriptor = props[i];
          descriptor.enumerable = descriptor.enumerable || false;
          descriptor.configurable = true;
          if ("value" in descriptor) descriptor.writable = true;
          Object.defineProperty(target, descriptor.key, descriptor);
        }
      }
      return function(Constructor, protoProps, staticProps) {
        if (protoProps) defineProperties(Constructor.prototype, protoProps);
        if (staticProps) defineProperties(Constructor, staticProps);
        return Constructor;
      };
    })();
    var _constants = require_constants2();
    var _encoder = require_encoder();
    var _encoder2 = _interopRequireDefault(_encoder);
    var _Barcode2 = require_Barcode();
    var _Barcode3 = _interopRequireDefault(_Barcode2);
    function _interopRequireDefault(obj) {
      return obj && obj.__esModule ? obj : { default: obj };
    }
    function _classCallCheck(instance, Constructor) {
      if (!(instance instanceof Constructor)) {
        throw new TypeError("Cannot call a class as a function");
      }
    }
    function _possibleConstructorReturn(self, call) {
      if (!self) {
        throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
      }
      return call && (typeof call === "object" || typeof call === "function") ? call : self;
    }
    function _inherits(subClass, superClass) {
      if (typeof superClass !== "function" && superClass !== null) {
        throw new TypeError("Super expression must either be null or a function, not " + typeof superClass);
      }
      subClass.prototype = Object.create(superClass && superClass.prototype, { constructor: { value: subClass, enumerable: false, writable: true, configurable: true } });
      if (superClass) Object.setPrototypeOf ? Object.setPrototypeOf(subClass, superClass) : subClass.__proto__ = superClass;
    }
    var EAN2 = (function(_Barcode) {
      _inherits(EAN22, _Barcode);
      function EAN22(data, options) {
        _classCallCheck(this, EAN22);
        return _possibleConstructorReturn(this, (EAN22.__proto__ || Object.getPrototypeOf(EAN22)).call(this, data, options));
      }
      _createClass(EAN22, [{
        key: "valid",
        value: function valid() {
          return this.data.search(/^[0-9]{2}$/) !== -1;
        }
      }, {
        key: "encode",
        value: function encode() {
          var structure = _constants.EAN2_STRUCTURE[parseInt(this.data) % 4];
          return {
            // Start bits + Encode the two digits with 01 in between
            data: "1011" + (0, _encoder2.default)(this.data, structure, "01"),
            text: this.text
          };
        }
      }]);
      return EAN22;
    })(_Barcode3.default);
    exports.default = EAN2;
  }
});

// ../../node_modules/.pnpm/jsbarcode@3.12.3/node_modules/jsbarcode/bin/barcodes/EAN_UPC/UPC.js
var require_UPC = __commonJS({
  "../../node_modules/.pnpm/jsbarcode@3.12.3/node_modules/jsbarcode/bin/barcodes/EAN_UPC/UPC.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", {
      value: true
    });
    var _createClass = /* @__PURE__ */ (function() {
      function defineProperties(target, props) {
        for (var i = 0; i < props.length; i++) {
          var descriptor = props[i];
          descriptor.enumerable = descriptor.enumerable || false;
          descriptor.configurable = true;
          if ("value" in descriptor) descriptor.writable = true;
          Object.defineProperty(target, descriptor.key, descriptor);
        }
      }
      return function(Constructor, protoProps, staticProps) {
        if (protoProps) defineProperties(Constructor.prototype, protoProps);
        if (staticProps) defineProperties(Constructor, staticProps);
        return Constructor;
      };
    })();
    exports.checksum = checksum;
    var _encoder = require_encoder();
    var _encoder2 = _interopRequireDefault(_encoder);
    var _Barcode2 = require_Barcode();
    var _Barcode3 = _interopRequireDefault(_Barcode2);
    function _interopRequireDefault(obj) {
      return obj && obj.__esModule ? obj : { default: obj };
    }
    function _classCallCheck(instance, Constructor) {
      if (!(instance instanceof Constructor)) {
        throw new TypeError("Cannot call a class as a function");
      }
    }
    function _possibleConstructorReturn(self, call) {
      if (!self) {
        throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
      }
      return call && (typeof call === "object" || typeof call === "function") ? call : self;
    }
    function _inherits(subClass, superClass) {
      if (typeof superClass !== "function" && superClass !== null) {
        throw new TypeError("Super expression must either be null or a function, not " + typeof superClass);
      }
      subClass.prototype = Object.create(superClass && superClass.prototype, { constructor: { value: subClass, enumerable: false, writable: true, configurable: true } });
      if (superClass) Object.setPrototypeOf ? Object.setPrototypeOf(subClass, superClass) : subClass.__proto__ = superClass;
    }
    var UPC = (function(_Barcode) {
      _inherits(UPC2, _Barcode);
      function UPC2(data, options) {
        _classCallCheck(this, UPC2);
        if (data.search(/^[0-9]{11}$/) !== -1) {
          data += checksum(data);
        }
        var _this = _possibleConstructorReturn(this, (UPC2.__proto__ || Object.getPrototypeOf(UPC2)).call(this, data, options));
        _this.displayValue = options.displayValue;
        if (options.fontSize > options.width * 10) {
          _this.fontSize = options.width * 10;
        } else {
          _this.fontSize = options.fontSize;
        }
        _this.guardHeight = options.height + _this.fontSize / 2 + options.textMargin;
        return _this;
      }
      _createClass(UPC2, [{
        key: "valid",
        value: function valid() {
          return this.data.search(/^[0-9]{12}$/) !== -1 && this.data[11] == checksum(this.data);
        }
      }, {
        key: "encode",
        value: function encode() {
          if (this.options.flat) {
            return this.flatEncoding();
          } else {
            return this.guardedEncoding();
          }
        }
      }, {
        key: "flatEncoding",
        value: function flatEncoding() {
          var result = "";
          result += "101";
          result += (0, _encoder2.default)(this.data.substr(0, 6), "LLLLLL");
          result += "01010";
          result += (0, _encoder2.default)(this.data.substr(6, 6), "RRRRRR");
          result += "101";
          return {
            data: result,
            text: this.text
          };
        }
      }, {
        key: "guardedEncoding",
        value: function guardedEncoding() {
          var result = [];
          if (this.displayValue) {
            result.push({
              data: "00000000",
              text: this.text.substr(0, 1),
              options: { textAlign: "left", fontSize: this.fontSize }
            });
          }
          result.push({
            data: "101" + (0, _encoder2.default)(this.data[0], "L"),
            options: { height: this.guardHeight }
          });
          result.push({
            data: (0, _encoder2.default)(this.data.substr(1, 5), "LLLLL"),
            text: this.text.substr(1, 5),
            options: { fontSize: this.fontSize }
          });
          result.push({
            data: "01010",
            options: { height: this.guardHeight }
          });
          result.push({
            data: (0, _encoder2.default)(this.data.substr(6, 5), "RRRRR"),
            text: this.text.substr(6, 5),
            options: { fontSize: this.fontSize }
          });
          result.push({
            data: (0, _encoder2.default)(this.data[11], "R") + "101",
            options: { height: this.guardHeight }
          });
          if (this.displayValue) {
            result.push({
              data: "00000000",
              text: this.text.substr(11, 1),
              options: { textAlign: "right", fontSize: this.fontSize }
            });
          }
          return result;
        }
      }]);
      return UPC2;
    })(_Barcode3.default);
    function checksum(number2) {
      var result = 0;
      var i;
      for (i = 1; i < 11; i += 2) {
        result += parseInt(number2[i]);
      }
      for (i = 0; i < 11; i += 2) {
        result += parseInt(number2[i]) * 3;
      }
      return (10 - result % 10) % 10;
    }
    exports.default = UPC;
  }
});

// ../../node_modules/.pnpm/jsbarcode@3.12.3/node_modules/jsbarcode/bin/barcodes/EAN_UPC/UPCE.js
var require_UPCE = __commonJS({
  "../../node_modules/.pnpm/jsbarcode@3.12.3/node_modules/jsbarcode/bin/barcodes/EAN_UPC/UPCE.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", {
      value: true
    });
    var _createClass = /* @__PURE__ */ (function() {
      function defineProperties(target, props) {
        for (var i = 0; i < props.length; i++) {
          var descriptor = props[i];
          descriptor.enumerable = descriptor.enumerable || false;
          descriptor.configurable = true;
          if ("value" in descriptor) descriptor.writable = true;
          Object.defineProperty(target, descriptor.key, descriptor);
        }
      }
      return function(Constructor, protoProps, staticProps) {
        if (protoProps) defineProperties(Constructor.prototype, protoProps);
        if (staticProps) defineProperties(Constructor, staticProps);
        return Constructor;
      };
    })();
    var _encoder = require_encoder();
    var _encoder2 = _interopRequireDefault(_encoder);
    var _Barcode2 = require_Barcode();
    var _Barcode3 = _interopRequireDefault(_Barcode2);
    var _UPC = require_UPC();
    function _interopRequireDefault(obj) {
      return obj && obj.__esModule ? obj : { default: obj };
    }
    function _classCallCheck(instance, Constructor) {
      if (!(instance instanceof Constructor)) {
        throw new TypeError("Cannot call a class as a function");
      }
    }
    function _possibleConstructorReturn(self, call) {
      if (!self) {
        throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
      }
      return call && (typeof call === "object" || typeof call === "function") ? call : self;
    }
    function _inherits(subClass, superClass) {
      if (typeof superClass !== "function" && superClass !== null) {
        throw new TypeError("Super expression must either be null or a function, not " + typeof superClass);
      }
      subClass.prototype = Object.create(superClass && superClass.prototype, { constructor: { value: subClass, enumerable: false, writable: true, configurable: true } });
      if (superClass) Object.setPrototypeOf ? Object.setPrototypeOf(subClass, superClass) : subClass.__proto__ = superClass;
    }
    var EXPANSIONS = ["XX00000XXX", "XX10000XXX", "XX20000XXX", "XXX00000XX", "XXXX00000X", "XXXXX00005", "XXXXX00006", "XXXXX00007", "XXXXX00008", "XXXXX00009"];
    var PARITIES = [["EEEOOO", "OOOEEE"], ["EEOEOO", "OOEOEE"], ["EEOOEO", "OOEEOE"], ["EEOOOE", "OOEEEO"], ["EOEEOO", "OEOOEE"], ["EOOEEO", "OEEOOE"], ["EOOOEE", "OEEEOO"], ["EOEOEO", "OEOEOE"], ["EOEOOE", "OEOEEO"], ["EOOEOE", "OEEOEO"]];
    var UPCE = (function(_Barcode) {
      _inherits(UPCE2, _Barcode);
      function UPCE2(data, options) {
        _classCallCheck(this, UPCE2);
        var _this = _possibleConstructorReturn(this, (UPCE2.__proto__ || Object.getPrototypeOf(UPCE2)).call(this, data, options));
        _this.isValid = false;
        if (data.search(/^[0-9]{6}$/) !== -1) {
          _this.middleDigits = data;
          _this.upcA = expandToUPCA(data, "0");
          _this.text = options.text || "" + _this.upcA[0] + data + _this.upcA[_this.upcA.length - 1];
          _this.isValid = true;
        } else if (data.search(/^[01][0-9]{7}$/) !== -1) {
          _this.middleDigits = data.substring(1, data.length - 1);
          _this.upcA = expandToUPCA(_this.middleDigits, data[0]);
          if (_this.upcA[_this.upcA.length - 1] === data[data.length - 1]) {
            _this.isValid = true;
          } else {
            return _possibleConstructorReturn(_this);
          }
        } else {
          return _possibleConstructorReturn(_this);
        }
        _this.displayValue = options.displayValue;
        if (options.fontSize > options.width * 10) {
          _this.fontSize = options.width * 10;
        } else {
          _this.fontSize = options.fontSize;
        }
        _this.guardHeight = options.height + _this.fontSize / 2 + options.textMargin;
        return _this;
      }
      _createClass(UPCE2, [{
        key: "valid",
        value: function valid() {
          return this.isValid;
        }
      }, {
        key: "encode",
        value: function encode() {
          if (this.options.flat) {
            return this.flatEncoding();
          } else {
            return this.guardedEncoding();
          }
        }
      }, {
        key: "flatEncoding",
        value: function flatEncoding() {
          var result = "";
          result += "101";
          result += this.encodeMiddleDigits();
          result += "010101";
          return {
            data: result,
            text: this.text
          };
        }
      }, {
        key: "guardedEncoding",
        value: function guardedEncoding() {
          var result = [];
          if (this.displayValue) {
            result.push({
              data: "00000000",
              text: this.text[0],
              options: { textAlign: "left", fontSize: this.fontSize }
            });
          }
          result.push({
            data: "101",
            options: { height: this.guardHeight }
          });
          result.push({
            data: this.encodeMiddleDigits(),
            text: this.text.substring(1, 7),
            options: { fontSize: this.fontSize }
          });
          result.push({
            data: "010101",
            options: { height: this.guardHeight }
          });
          if (this.displayValue) {
            result.push({
              data: "00000000",
              text: this.text[7],
              options: { textAlign: "right", fontSize: this.fontSize }
            });
          }
          return result;
        }
      }, {
        key: "encodeMiddleDigits",
        value: function encodeMiddleDigits() {
          var numberSystem = this.upcA[0];
          var checkDigit = this.upcA[this.upcA.length - 1];
          var parity = PARITIES[parseInt(checkDigit)][parseInt(numberSystem)];
          return (0, _encoder2.default)(this.middleDigits, parity);
        }
      }]);
      return UPCE2;
    })(_Barcode3.default);
    function expandToUPCA(middleDigits, numberSystem) {
      var lastUpcE = parseInt(middleDigits[middleDigits.length - 1]);
      var expansion = EXPANSIONS[lastUpcE];
      var result = "";
      var digitIndex = 0;
      for (var i = 0; i < expansion.length; i++) {
        var c = expansion[i];
        if (c === "X") {
          result += middleDigits[digitIndex++];
        } else {
          result += c;
        }
      }
      result = "" + numberSystem + result;
      return "" + result + (0, _UPC.checksum)(result);
    }
    exports.default = UPCE;
  }
});

// ../../node_modules/.pnpm/jsbarcode@3.12.3/node_modules/jsbarcode/bin/barcodes/EAN_UPC/index.js
var require_EAN_UPC = __commonJS({
  "../../node_modules/.pnpm/jsbarcode@3.12.3/node_modules/jsbarcode/bin/barcodes/EAN_UPC/index.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", {
      value: true
    });
    exports.UPCE = exports.UPC = exports.EAN2 = exports.EAN5 = exports.EAN8 = exports.EAN13 = void 0;
    var _EAN = require_EAN13();
    var _EAN2 = _interopRequireDefault(_EAN);
    var _EAN3 = require_EAN8();
    var _EAN4 = _interopRequireDefault(_EAN3);
    var _EAN5 = require_EAN5();
    var _EAN6 = _interopRequireDefault(_EAN5);
    var _EAN7 = require_EAN2();
    var _EAN8 = _interopRequireDefault(_EAN7);
    var _UPC = require_UPC();
    var _UPC2 = _interopRequireDefault(_UPC);
    var _UPCE = require_UPCE();
    var _UPCE2 = _interopRequireDefault(_UPCE);
    function _interopRequireDefault(obj) {
      return obj && obj.__esModule ? obj : { default: obj };
    }
    exports.EAN13 = _EAN2.default;
    exports.EAN8 = _EAN4.default;
    exports.EAN5 = _EAN6.default;
    exports.EAN2 = _EAN8.default;
    exports.UPC = _UPC2.default;
    exports.UPCE = _UPCE2.default;
  }
});

// ../../node_modules/.pnpm/jsbarcode@3.12.3/node_modules/jsbarcode/bin/barcodes/ITF/constants.js
var require_constants3 = __commonJS({
  "../../node_modules/.pnpm/jsbarcode@3.12.3/node_modules/jsbarcode/bin/barcodes/ITF/constants.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", {
      value: true
    });
    var START_BIN = exports.START_BIN = "1010";
    var END_BIN = exports.END_BIN = "11101";
    var BINARIES = exports.BINARIES = ["00110", "10001", "01001", "11000", "00101", "10100", "01100", "00011", "10010", "01010"];
  }
});

// ../../node_modules/.pnpm/jsbarcode@3.12.3/node_modules/jsbarcode/bin/barcodes/ITF/ITF.js
var require_ITF = __commonJS({
  "../../node_modules/.pnpm/jsbarcode@3.12.3/node_modules/jsbarcode/bin/barcodes/ITF/ITF.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", {
      value: true
    });
    var _createClass = /* @__PURE__ */ (function() {
      function defineProperties(target, props) {
        for (var i = 0; i < props.length; i++) {
          var descriptor = props[i];
          descriptor.enumerable = descriptor.enumerable || false;
          descriptor.configurable = true;
          if ("value" in descriptor) descriptor.writable = true;
          Object.defineProperty(target, descriptor.key, descriptor);
        }
      }
      return function(Constructor, protoProps, staticProps) {
        if (protoProps) defineProperties(Constructor.prototype, protoProps);
        if (staticProps) defineProperties(Constructor, staticProps);
        return Constructor;
      };
    })();
    var _constants = require_constants3();
    var _Barcode2 = require_Barcode();
    var _Barcode3 = _interopRequireDefault(_Barcode2);
    function _interopRequireDefault(obj) {
      return obj && obj.__esModule ? obj : { default: obj };
    }
    function _classCallCheck(instance, Constructor) {
      if (!(instance instanceof Constructor)) {
        throw new TypeError("Cannot call a class as a function");
      }
    }
    function _possibleConstructorReturn(self, call) {
      if (!self) {
        throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
      }
      return call && (typeof call === "object" || typeof call === "function") ? call : self;
    }
    function _inherits(subClass, superClass) {
      if (typeof superClass !== "function" && superClass !== null) {
        throw new TypeError("Super expression must either be null or a function, not " + typeof superClass);
      }
      subClass.prototype = Object.create(superClass && superClass.prototype, { constructor: { value: subClass, enumerable: false, writable: true, configurable: true } });
      if (superClass) Object.setPrototypeOf ? Object.setPrototypeOf(subClass, superClass) : subClass.__proto__ = superClass;
    }
    var ITF = (function(_Barcode) {
      _inherits(ITF2, _Barcode);
      function ITF2() {
        _classCallCheck(this, ITF2);
        return _possibleConstructorReturn(this, (ITF2.__proto__ || Object.getPrototypeOf(ITF2)).apply(this, arguments));
      }
      _createClass(ITF2, [{
        key: "valid",
        value: function valid() {
          return this.data.search(/^([0-9]{2})+$/) !== -1;
        }
      }, {
        key: "encode",
        value: function encode() {
          var _this2 = this;
          var encoded = this.data.match(/.{2}/g).map(function(pair) {
            return _this2.encodePair(pair);
          }).join("");
          return {
            data: _constants.START_BIN + encoded + _constants.END_BIN,
            text: this.text
          };
        }
        // Calculate the data of a number pair
      }, {
        key: "encodePair",
        value: function encodePair(pair) {
          var second = _constants.BINARIES[pair[1]];
          return _constants.BINARIES[pair[0]].split("").map(function(first, idx) {
            return (first === "1" ? "111" : "1") + (second[idx] === "1" ? "000" : "0");
          }).join("");
        }
      }]);
      return ITF2;
    })(_Barcode3.default);
    exports.default = ITF;
  }
});

// ../../node_modules/.pnpm/jsbarcode@3.12.3/node_modules/jsbarcode/bin/barcodes/ITF/ITF14.js
var require_ITF14 = __commonJS({
  "../../node_modules/.pnpm/jsbarcode@3.12.3/node_modules/jsbarcode/bin/barcodes/ITF/ITF14.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", {
      value: true
    });
    var _createClass = /* @__PURE__ */ (function() {
      function defineProperties(target, props) {
        for (var i = 0; i < props.length; i++) {
          var descriptor = props[i];
          descriptor.enumerable = descriptor.enumerable || false;
          descriptor.configurable = true;
          if ("value" in descriptor) descriptor.writable = true;
          Object.defineProperty(target, descriptor.key, descriptor);
        }
      }
      return function(Constructor, protoProps, staticProps) {
        if (protoProps) defineProperties(Constructor.prototype, protoProps);
        if (staticProps) defineProperties(Constructor, staticProps);
        return Constructor;
      };
    })();
    var _ITF2 = require_ITF();
    var _ITF3 = _interopRequireDefault(_ITF2);
    function _interopRequireDefault(obj) {
      return obj && obj.__esModule ? obj : { default: obj };
    }
    function _classCallCheck(instance, Constructor) {
      if (!(instance instanceof Constructor)) {
        throw new TypeError("Cannot call a class as a function");
      }
    }
    function _possibleConstructorReturn(self, call) {
      if (!self) {
        throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
      }
      return call && (typeof call === "object" || typeof call === "function") ? call : self;
    }
    function _inherits(subClass, superClass) {
      if (typeof superClass !== "function" && superClass !== null) {
        throw new TypeError("Super expression must either be null or a function, not " + typeof superClass);
      }
      subClass.prototype = Object.create(superClass && superClass.prototype, { constructor: { value: subClass, enumerable: false, writable: true, configurable: true } });
      if (superClass) Object.setPrototypeOf ? Object.setPrototypeOf(subClass, superClass) : subClass.__proto__ = superClass;
    }
    var checksum = function checksum2(data) {
      var res = data.substr(0, 13).split("").map(function(num) {
        return parseInt(num, 10);
      }).reduce(function(sum, n, idx) {
        return sum + n * (3 - idx % 2 * 2);
      }, 0);
      return Math.ceil(res / 10) * 10 - res;
    };
    var ITF14 = (function(_ITF) {
      _inherits(ITF142, _ITF);
      function ITF142(data, options) {
        _classCallCheck(this, ITF142);
        if (data.search(/^[0-9]{13}$/) !== -1) {
          data += checksum(data);
        }
        return _possibleConstructorReturn(this, (ITF142.__proto__ || Object.getPrototypeOf(ITF142)).call(this, data, options));
      }
      _createClass(ITF142, [{
        key: "valid",
        value: function valid() {
          return this.data.search(/^[0-9]{14}$/) !== -1 && +this.data[13] === checksum(this.data);
        }
      }]);
      return ITF142;
    })(_ITF3.default);
    exports.default = ITF14;
  }
});

// ../../node_modules/.pnpm/jsbarcode@3.12.3/node_modules/jsbarcode/bin/barcodes/ITF/index.js
var require_ITF2 = __commonJS({
  "../../node_modules/.pnpm/jsbarcode@3.12.3/node_modules/jsbarcode/bin/barcodes/ITF/index.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", {
      value: true
    });
    exports.ITF14 = exports.ITF = void 0;
    var _ITF = require_ITF();
    var _ITF2 = _interopRequireDefault(_ITF);
    var _ITF3 = require_ITF14();
    var _ITF4 = _interopRequireDefault(_ITF3);
    function _interopRequireDefault(obj) {
      return obj && obj.__esModule ? obj : { default: obj };
    }
    exports.ITF = _ITF2.default;
    exports.ITF14 = _ITF4.default;
  }
});

// ../../node_modules/.pnpm/jsbarcode@3.12.3/node_modules/jsbarcode/bin/barcodes/MSI/MSI.js
var require_MSI = __commonJS({
  "../../node_modules/.pnpm/jsbarcode@3.12.3/node_modules/jsbarcode/bin/barcodes/MSI/MSI.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", {
      value: true
    });
    var _createClass = /* @__PURE__ */ (function() {
      function defineProperties(target, props) {
        for (var i = 0; i < props.length; i++) {
          var descriptor = props[i];
          descriptor.enumerable = descriptor.enumerable || false;
          descriptor.configurable = true;
          if ("value" in descriptor) descriptor.writable = true;
          Object.defineProperty(target, descriptor.key, descriptor);
        }
      }
      return function(Constructor, protoProps, staticProps) {
        if (protoProps) defineProperties(Constructor.prototype, protoProps);
        if (staticProps) defineProperties(Constructor, staticProps);
        return Constructor;
      };
    })();
    var _Barcode2 = require_Barcode();
    var _Barcode3 = _interopRequireDefault(_Barcode2);
    function _interopRequireDefault(obj) {
      return obj && obj.__esModule ? obj : { default: obj };
    }
    function _classCallCheck(instance, Constructor) {
      if (!(instance instanceof Constructor)) {
        throw new TypeError("Cannot call a class as a function");
      }
    }
    function _possibleConstructorReturn(self, call) {
      if (!self) {
        throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
      }
      return call && (typeof call === "object" || typeof call === "function") ? call : self;
    }
    function _inherits(subClass, superClass) {
      if (typeof superClass !== "function" && superClass !== null) {
        throw new TypeError("Super expression must either be null or a function, not " + typeof superClass);
      }
      subClass.prototype = Object.create(superClass && superClass.prototype, { constructor: { value: subClass, enumerable: false, writable: true, configurable: true } });
      if (superClass) Object.setPrototypeOf ? Object.setPrototypeOf(subClass, superClass) : subClass.__proto__ = superClass;
    }
    var MSI = (function(_Barcode) {
      _inherits(MSI2, _Barcode);
      function MSI2(data, options) {
        _classCallCheck(this, MSI2);
        return _possibleConstructorReturn(this, (MSI2.__proto__ || Object.getPrototypeOf(MSI2)).call(this, data, options));
      }
      _createClass(MSI2, [{
        key: "encode",
        value: function encode() {
          var ret = "110";
          for (var i = 0; i < this.data.length; i++) {
            var digit = parseInt(this.data[i]);
            var bin = digit.toString(2);
            bin = addZeroes(bin, 4 - bin.length);
            for (var b = 0; b < bin.length; b++) {
              ret += bin[b] == "0" ? "100" : "110";
            }
          }
          ret += "1001";
          return {
            data: ret,
            text: this.text
          };
        }
      }, {
        key: "valid",
        value: function valid() {
          return this.data.search(/^[0-9]+$/) !== -1;
        }
      }]);
      return MSI2;
    })(_Barcode3.default);
    function addZeroes(number2, n) {
      for (var i = 0; i < n; i++) {
        number2 = "0" + number2;
      }
      return number2;
    }
    exports.default = MSI;
  }
});

// ../../node_modules/.pnpm/jsbarcode@3.12.3/node_modules/jsbarcode/bin/barcodes/MSI/checksums.js
var require_checksums = __commonJS({
  "../../node_modules/.pnpm/jsbarcode@3.12.3/node_modules/jsbarcode/bin/barcodes/MSI/checksums.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", {
      value: true
    });
    exports.mod10 = mod10;
    exports.mod11 = mod11;
    function mod10(number2) {
      var sum = 0;
      for (var i = 0; i < number2.length; i++) {
        var n = parseInt(number2[i]);
        if ((i + number2.length) % 2 === 0) {
          sum += n;
        } else {
          sum += n * 2 % 10 + Math.floor(n * 2 / 10);
        }
      }
      return (10 - sum % 10) % 10;
    }
    function mod11(number2) {
      var sum = 0;
      var weights = [2, 3, 4, 5, 6, 7];
      for (var i = 0; i < number2.length; i++) {
        var n = parseInt(number2[number2.length - 1 - i]);
        sum += weights[i % weights.length] * n;
      }
      return (11 - sum % 11) % 11;
    }
  }
});

// ../../node_modules/.pnpm/jsbarcode@3.12.3/node_modules/jsbarcode/bin/barcodes/MSI/MSI10.js
var require_MSI10 = __commonJS({
  "../../node_modules/.pnpm/jsbarcode@3.12.3/node_modules/jsbarcode/bin/barcodes/MSI/MSI10.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", {
      value: true
    });
    var _MSI2 = require_MSI();
    var _MSI3 = _interopRequireDefault(_MSI2);
    var _checksums = require_checksums();
    function _interopRequireDefault(obj) {
      return obj && obj.__esModule ? obj : { default: obj };
    }
    function _classCallCheck(instance, Constructor) {
      if (!(instance instanceof Constructor)) {
        throw new TypeError("Cannot call a class as a function");
      }
    }
    function _possibleConstructorReturn(self, call) {
      if (!self) {
        throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
      }
      return call && (typeof call === "object" || typeof call === "function") ? call : self;
    }
    function _inherits(subClass, superClass) {
      if (typeof superClass !== "function" && superClass !== null) {
        throw new TypeError("Super expression must either be null or a function, not " + typeof superClass);
      }
      subClass.prototype = Object.create(superClass && superClass.prototype, { constructor: { value: subClass, enumerable: false, writable: true, configurable: true } });
      if (superClass) Object.setPrototypeOf ? Object.setPrototypeOf(subClass, superClass) : subClass.__proto__ = superClass;
    }
    var MSI10 = (function(_MSI) {
      _inherits(MSI102, _MSI);
      function MSI102(data, options) {
        _classCallCheck(this, MSI102);
        return _possibleConstructorReturn(this, (MSI102.__proto__ || Object.getPrototypeOf(MSI102)).call(this, data + (0, _checksums.mod10)(data), options));
      }
      return MSI102;
    })(_MSI3.default);
    exports.default = MSI10;
  }
});

// ../../node_modules/.pnpm/jsbarcode@3.12.3/node_modules/jsbarcode/bin/barcodes/MSI/MSI11.js
var require_MSI11 = __commonJS({
  "../../node_modules/.pnpm/jsbarcode@3.12.3/node_modules/jsbarcode/bin/barcodes/MSI/MSI11.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", {
      value: true
    });
    var _MSI2 = require_MSI();
    var _MSI3 = _interopRequireDefault(_MSI2);
    var _checksums = require_checksums();
    function _interopRequireDefault(obj) {
      return obj && obj.__esModule ? obj : { default: obj };
    }
    function _classCallCheck(instance, Constructor) {
      if (!(instance instanceof Constructor)) {
        throw new TypeError("Cannot call a class as a function");
      }
    }
    function _possibleConstructorReturn(self, call) {
      if (!self) {
        throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
      }
      return call && (typeof call === "object" || typeof call === "function") ? call : self;
    }
    function _inherits(subClass, superClass) {
      if (typeof superClass !== "function" && superClass !== null) {
        throw new TypeError("Super expression must either be null or a function, not " + typeof superClass);
      }
      subClass.prototype = Object.create(superClass && superClass.prototype, { constructor: { value: subClass, enumerable: false, writable: true, configurable: true } });
      if (superClass) Object.setPrototypeOf ? Object.setPrototypeOf(subClass, superClass) : subClass.__proto__ = superClass;
    }
    var MSI11 = (function(_MSI) {
      _inherits(MSI112, _MSI);
      function MSI112(data, options) {
        _classCallCheck(this, MSI112);
        return _possibleConstructorReturn(this, (MSI112.__proto__ || Object.getPrototypeOf(MSI112)).call(this, data + (0, _checksums.mod11)(data), options));
      }
      return MSI112;
    })(_MSI3.default);
    exports.default = MSI11;
  }
});

// ../../node_modules/.pnpm/jsbarcode@3.12.3/node_modules/jsbarcode/bin/barcodes/MSI/MSI1010.js
var require_MSI1010 = __commonJS({
  "../../node_modules/.pnpm/jsbarcode@3.12.3/node_modules/jsbarcode/bin/barcodes/MSI/MSI1010.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", {
      value: true
    });
    var _MSI2 = require_MSI();
    var _MSI3 = _interopRequireDefault(_MSI2);
    var _checksums = require_checksums();
    function _interopRequireDefault(obj) {
      return obj && obj.__esModule ? obj : { default: obj };
    }
    function _classCallCheck(instance, Constructor) {
      if (!(instance instanceof Constructor)) {
        throw new TypeError("Cannot call a class as a function");
      }
    }
    function _possibleConstructorReturn(self, call) {
      if (!self) {
        throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
      }
      return call && (typeof call === "object" || typeof call === "function") ? call : self;
    }
    function _inherits(subClass, superClass) {
      if (typeof superClass !== "function" && superClass !== null) {
        throw new TypeError("Super expression must either be null or a function, not " + typeof superClass);
      }
      subClass.prototype = Object.create(superClass && superClass.prototype, { constructor: { value: subClass, enumerable: false, writable: true, configurable: true } });
      if (superClass) Object.setPrototypeOf ? Object.setPrototypeOf(subClass, superClass) : subClass.__proto__ = superClass;
    }
    var MSI1010 = (function(_MSI) {
      _inherits(MSI10102, _MSI);
      function MSI10102(data, options) {
        _classCallCheck(this, MSI10102);
        data += (0, _checksums.mod10)(data);
        data += (0, _checksums.mod10)(data);
        return _possibleConstructorReturn(this, (MSI10102.__proto__ || Object.getPrototypeOf(MSI10102)).call(this, data, options));
      }
      return MSI10102;
    })(_MSI3.default);
    exports.default = MSI1010;
  }
});

// ../../node_modules/.pnpm/jsbarcode@3.12.3/node_modules/jsbarcode/bin/barcodes/MSI/MSI1110.js
var require_MSI1110 = __commonJS({
  "../../node_modules/.pnpm/jsbarcode@3.12.3/node_modules/jsbarcode/bin/barcodes/MSI/MSI1110.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", {
      value: true
    });
    var _MSI2 = require_MSI();
    var _MSI3 = _interopRequireDefault(_MSI2);
    var _checksums = require_checksums();
    function _interopRequireDefault(obj) {
      return obj && obj.__esModule ? obj : { default: obj };
    }
    function _classCallCheck(instance, Constructor) {
      if (!(instance instanceof Constructor)) {
        throw new TypeError("Cannot call a class as a function");
      }
    }
    function _possibleConstructorReturn(self, call) {
      if (!self) {
        throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
      }
      return call && (typeof call === "object" || typeof call === "function") ? call : self;
    }
    function _inherits(subClass, superClass) {
      if (typeof superClass !== "function" && superClass !== null) {
        throw new TypeError("Super expression must either be null or a function, not " + typeof superClass);
      }
      subClass.prototype = Object.create(superClass && superClass.prototype, { constructor: { value: subClass, enumerable: false, writable: true, configurable: true } });
      if (superClass) Object.setPrototypeOf ? Object.setPrototypeOf(subClass, superClass) : subClass.__proto__ = superClass;
    }
    var MSI1110 = (function(_MSI) {
      _inherits(MSI11102, _MSI);
      function MSI11102(data, options) {
        _classCallCheck(this, MSI11102);
        data += (0, _checksums.mod11)(data);
        data += (0, _checksums.mod10)(data);
        return _possibleConstructorReturn(this, (MSI11102.__proto__ || Object.getPrototypeOf(MSI11102)).call(this, data, options));
      }
      return MSI11102;
    })(_MSI3.default);
    exports.default = MSI1110;
  }
});

// ../../node_modules/.pnpm/jsbarcode@3.12.3/node_modules/jsbarcode/bin/barcodes/MSI/index.js
var require_MSI2 = __commonJS({
  "../../node_modules/.pnpm/jsbarcode@3.12.3/node_modules/jsbarcode/bin/barcodes/MSI/index.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", {
      value: true
    });
    exports.MSI1110 = exports.MSI1010 = exports.MSI11 = exports.MSI10 = exports.MSI = void 0;
    var _MSI = require_MSI();
    var _MSI2 = _interopRequireDefault(_MSI);
    var _MSI3 = require_MSI10();
    var _MSI4 = _interopRequireDefault(_MSI3);
    var _MSI5 = require_MSI11();
    var _MSI6 = _interopRequireDefault(_MSI5);
    var _MSI7 = require_MSI1010();
    var _MSI8 = _interopRequireDefault(_MSI7);
    var _MSI9 = require_MSI1110();
    var _MSI10 = _interopRequireDefault(_MSI9);
    function _interopRequireDefault(obj) {
      return obj && obj.__esModule ? obj : { default: obj };
    }
    exports.MSI = _MSI2.default;
    exports.MSI10 = _MSI4.default;
    exports.MSI11 = _MSI6.default;
    exports.MSI1010 = _MSI8.default;
    exports.MSI1110 = _MSI10.default;
  }
});

// ../../node_modules/.pnpm/jsbarcode@3.12.3/node_modules/jsbarcode/bin/barcodes/pharmacode/index.js
var require_pharmacode = __commonJS({
  "../../node_modules/.pnpm/jsbarcode@3.12.3/node_modules/jsbarcode/bin/barcodes/pharmacode/index.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", {
      value: true
    });
    exports.pharmacode = void 0;
    var _createClass = /* @__PURE__ */ (function() {
      function defineProperties(target, props) {
        for (var i = 0; i < props.length; i++) {
          var descriptor = props[i];
          descriptor.enumerable = descriptor.enumerable || false;
          descriptor.configurable = true;
          if ("value" in descriptor) descriptor.writable = true;
          Object.defineProperty(target, descriptor.key, descriptor);
        }
      }
      return function(Constructor, protoProps, staticProps) {
        if (protoProps) defineProperties(Constructor.prototype, protoProps);
        if (staticProps) defineProperties(Constructor, staticProps);
        return Constructor;
      };
    })();
    var _Barcode2 = require_Barcode();
    var _Barcode3 = _interopRequireDefault(_Barcode2);
    function _interopRequireDefault(obj) {
      return obj && obj.__esModule ? obj : { default: obj };
    }
    function _classCallCheck(instance, Constructor) {
      if (!(instance instanceof Constructor)) {
        throw new TypeError("Cannot call a class as a function");
      }
    }
    function _possibleConstructorReturn(self, call) {
      if (!self) {
        throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
      }
      return call && (typeof call === "object" || typeof call === "function") ? call : self;
    }
    function _inherits(subClass, superClass) {
      if (typeof superClass !== "function" && superClass !== null) {
        throw new TypeError("Super expression must either be null or a function, not " + typeof superClass);
      }
      subClass.prototype = Object.create(superClass && superClass.prototype, { constructor: { value: subClass, enumerable: false, writable: true, configurable: true } });
      if (superClass) Object.setPrototypeOf ? Object.setPrototypeOf(subClass, superClass) : subClass.__proto__ = superClass;
    }
    var pharmacode = (function(_Barcode) {
      _inherits(pharmacode2, _Barcode);
      function pharmacode2(data, options) {
        _classCallCheck(this, pharmacode2);
        var _this = _possibleConstructorReturn(this, (pharmacode2.__proto__ || Object.getPrototypeOf(pharmacode2)).call(this, data, options));
        _this.number = parseInt(data, 10);
        return _this;
      }
      _createClass(pharmacode2, [{
        key: "encode",
        value: function encode() {
          var z = this.number;
          var result = "";
          while (!isNaN(z) && z != 0) {
            if (z % 2 === 0) {
              result = "11100" + result;
              z = (z - 2) / 2;
            } else {
              result = "100" + result;
              z = (z - 1) / 2;
            }
          }
          result = result.slice(0, -2);
          return {
            data: result,
            text: this.text
          };
        }
      }, {
        key: "valid",
        value: function valid() {
          return this.number >= 3 && this.number <= 131070;
        }
      }]);
      return pharmacode2;
    })(_Barcode3.default);
    exports.pharmacode = pharmacode;
  }
});

// ../../node_modules/.pnpm/jsbarcode@3.12.3/node_modules/jsbarcode/bin/barcodes/codabar/index.js
var require_codabar = __commonJS({
  "../../node_modules/.pnpm/jsbarcode@3.12.3/node_modules/jsbarcode/bin/barcodes/codabar/index.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", {
      value: true
    });
    exports.codabar = void 0;
    var _createClass = /* @__PURE__ */ (function() {
      function defineProperties(target, props) {
        for (var i = 0; i < props.length; i++) {
          var descriptor = props[i];
          descriptor.enumerable = descriptor.enumerable || false;
          descriptor.configurable = true;
          if ("value" in descriptor) descriptor.writable = true;
          Object.defineProperty(target, descriptor.key, descriptor);
        }
      }
      return function(Constructor, protoProps, staticProps) {
        if (protoProps) defineProperties(Constructor.prototype, protoProps);
        if (staticProps) defineProperties(Constructor, staticProps);
        return Constructor;
      };
    })();
    var _Barcode2 = require_Barcode();
    var _Barcode3 = _interopRequireDefault(_Barcode2);
    function _interopRequireDefault(obj) {
      return obj && obj.__esModule ? obj : { default: obj };
    }
    function _classCallCheck(instance, Constructor) {
      if (!(instance instanceof Constructor)) {
        throw new TypeError("Cannot call a class as a function");
      }
    }
    function _possibleConstructorReturn(self, call) {
      if (!self) {
        throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
      }
      return call && (typeof call === "object" || typeof call === "function") ? call : self;
    }
    function _inherits(subClass, superClass) {
      if (typeof superClass !== "function" && superClass !== null) {
        throw new TypeError("Super expression must either be null or a function, not " + typeof superClass);
      }
      subClass.prototype = Object.create(superClass && superClass.prototype, { constructor: { value: subClass, enumerable: false, writable: true, configurable: true } });
      if (superClass) Object.setPrototypeOf ? Object.setPrototypeOf(subClass, superClass) : subClass.__proto__ = superClass;
    }
    var codabar = (function(_Barcode) {
      _inherits(codabar2, _Barcode);
      function codabar2(data, options) {
        _classCallCheck(this, codabar2);
        if (data.search(/^[0-9\-\$\:\.\+\/]+$/) === 0) {
          data = "A" + data + "A";
        }
        var _this = _possibleConstructorReturn(this, (codabar2.__proto__ || Object.getPrototypeOf(codabar2)).call(this, data.toUpperCase(), options));
        _this.text = _this.options.text || _this.text.replace(/[A-D]/g, "");
        return _this;
      }
      _createClass(codabar2, [{
        key: "valid",
        value: function valid() {
          return this.data.search(/^[A-D][0-9\-\$\:\.\+\/]+[A-D]$/) !== -1;
        }
      }, {
        key: "encode",
        value: function encode() {
          var result = [];
          var encodings = this.getEncodings();
          for (var i = 0; i < this.data.length; i++) {
            result.push(encodings[this.data.charAt(i)]);
            if (i !== this.data.length - 1) {
              result.push("0");
            }
          }
          return {
            text: this.text,
            data: result.join("")
          };
        }
      }, {
        key: "getEncodings",
        value: function getEncodings() {
          return {
            "0": "101010011",
            "1": "101011001",
            "2": "101001011",
            "3": "110010101",
            "4": "101101001",
            "5": "110101001",
            "6": "100101011",
            "7": "100101101",
            "8": "100110101",
            "9": "110100101",
            "-": "101001101",
            "$": "101100101",
            ":": "1101011011",
            "/": "1101101011",
            ".": "1101101101",
            "+": "1011011011",
            "A": "1011001001",
            "B": "1001001011",
            "C": "1010010011",
            "D": "1010011001"
          };
        }
      }]);
      return codabar2;
    })(_Barcode3.default);
    exports.codabar = codabar;
  }
});

// ../../node_modules/.pnpm/jsbarcode@3.12.3/node_modules/jsbarcode/bin/barcodes/CODE93/constants.js
var require_constants4 = __commonJS({
  "../../node_modules/.pnpm/jsbarcode@3.12.3/node_modules/jsbarcode/bin/barcodes/CODE93/constants.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", {
      value: true
    });
    var SYMBOLS = exports.SYMBOLS = [
      "0",
      "1",
      "2",
      "3",
      "4",
      "5",
      "6",
      "7",
      "8",
      "9",
      "A",
      "B",
      "C",
      "D",
      "E",
      "F",
      "G",
      "H",
      "I",
      "J",
      "K",
      "L",
      "M",
      "N",
      "O",
      "P",
      "Q",
      "R",
      "S",
      "T",
      "U",
      "V",
      "W",
      "X",
      "Y",
      "Z",
      "-",
      ".",
      " ",
      "$",
      "/",
      "+",
      "%",
      // Only used for csum and multi-symbols character encodings
      "($)",
      "(%)",
      "(/)",
      "(+)",
      // Start/Stop
      "ÿ"
    ];
    var BINARIES = exports.BINARIES = ["100010100", "101001000", "101000100", "101000010", "100101000", "100100100", "100100010", "101010000", "100010010", "100001010", "110101000", "110100100", "110100010", "110010100", "110010010", "110001010", "101101000", "101100100", "101100010", "100110100", "100011010", "101011000", "101001100", "101000110", "100101100", "100010110", "110110100", "110110010", "110101100", "110100110", "110010110", "110011010", "101101100", "101100110", "100110110", "100111010", "100101110", "111010100", "111010010", "111001010", "101101110", "101110110", "110101110", "100100110", "111011010", "111010110", "100110010", "101011110"];
    var MULTI_SYMBOLS = exports.MULTI_SYMBOLS = {
      "\0": ["(%)", "U"],
      "": ["($)", "A"],
      "": ["($)", "B"],
      "": ["($)", "C"],
      "": ["($)", "D"],
      "": ["($)", "E"],
      "": ["($)", "F"],
      "\x07": ["($)", "G"],
      "\b": ["($)", "H"],
      "	": ["($)", "I"],
      "\n": ["($)", "J"],
      "\v": ["($)", "K"],
      "\f": ["($)", "L"],
      "\r": ["($)", "M"],
      "": ["($)", "N"],
      "": ["($)", "O"],
      "": ["($)", "P"],
      "": ["($)", "Q"],
      "": ["($)", "R"],
      "": ["($)", "S"],
      "": ["($)", "T"],
      "": ["($)", "U"],
      "": ["($)", "V"],
      "": ["($)", "W"],
      "": ["($)", "X"],
      "": ["($)", "Y"],
      "": ["($)", "Z"],
      "\x1B": ["(%)", "A"],
      "": ["(%)", "B"],
      "": ["(%)", "C"],
      "": ["(%)", "D"],
      "": ["(%)", "E"],
      "!": ["(/)", "A"],
      '"': ["(/)", "B"],
      "#": ["(/)", "C"],
      "&": ["(/)", "F"],
      "'": ["(/)", "G"],
      "(": ["(/)", "H"],
      ")": ["(/)", "I"],
      "*": ["(/)", "J"],
      ",": ["(/)", "L"],
      ":": ["(/)", "Z"],
      ";": ["(%)", "F"],
      "<": ["(%)", "G"],
      "=": ["(%)", "H"],
      ">": ["(%)", "I"],
      "?": ["(%)", "J"],
      "@": ["(%)", "V"],
      "[": ["(%)", "K"],
      "\\": ["(%)", "L"],
      "]": ["(%)", "M"],
      "^": ["(%)", "N"],
      "_": ["(%)", "O"],
      "`": ["(%)", "W"],
      "a": ["(+)", "A"],
      "b": ["(+)", "B"],
      "c": ["(+)", "C"],
      "d": ["(+)", "D"],
      "e": ["(+)", "E"],
      "f": ["(+)", "F"],
      "g": ["(+)", "G"],
      "h": ["(+)", "H"],
      "i": ["(+)", "I"],
      "j": ["(+)", "J"],
      "k": ["(+)", "K"],
      "l": ["(+)", "L"],
      "m": ["(+)", "M"],
      "n": ["(+)", "N"],
      "o": ["(+)", "O"],
      "p": ["(+)", "P"],
      "q": ["(+)", "Q"],
      "r": ["(+)", "R"],
      "s": ["(+)", "S"],
      "t": ["(+)", "T"],
      "u": ["(+)", "U"],
      "v": ["(+)", "V"],
      "w": ["(+)", "W"],
      "x": ["(+)", "X"],
      "y": ["(+)", "Y"],
      "z": ["(+)", "Z"],
      "{": ["(%)", "P"],
      "|": ["(%)", "Q"],
      "}": ["(%)", "R"],
      "~": ["(%)", "S"],
      "": ["(%)", "T"]
    };
  }
});

// ../../node_modules/.pnpm/jsbarcode@3.12.3/node_modules/jsbarcode/bin/barcodes/CODE93/CODE93.js
var require_CODE93 = __commonJS({
  "../../node_modules/.pnpm/jsbarcode@3.12.3/node_modules/jsbarcode/bin/barcodes/CODE93/CODE93.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", {
      value: true
    });
    var _createClass = /* @__PURE__ */ (function() {
      function defineProperties(target, props) {
        for (var i = 0; i < props.length; i++) {
          var descriptor = props[i];
          descriptor.enumerable = descriptor.enumerable || false;
          descriptor.configurable = true;
          if ("value" in descriptor) descriptor.writable = true;
          Object.defineProperty(target, descriptor.key, descriptor);
        }
      }
      return function(Constructor, protoProps, staticProps) {
        if (protoProps) defineProperties(Constructor.prototype, protoProps);
        if (staticProps) defineProperties(Constructor, staticProps);
        return Constructor;
      };
    })();
    var _constants = require_constants4();
    var _Barcode2 = require_Barcode();
    var _Barcode3 = _interopRequireDefault(_Barcode2);
    function _interopRequireDefault(obj) {
      return obj && obj.__esModule ? obj : { default: obj };
    }
    function _classCallCheck(instance, Constructor) {
      if (!(instance instanceof Constructor)) {
        throw new TypeError("Cannot call a class as a function");
      }
    }
    function _possibleConstructorReturn(self, call) {
      if (!self) {
        throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
      }
      return call && (typeof call === "object" || typeof call === "function") ? call : self;
    }
    function _inherits(subClass, superClass) {
      if (typeof superClass !== "function" && superClass !== null) {
        throw new TypeError("Super expression must either be null or a function, not " + typeof superClass);
      }
      subClass.prototype = Object.create(superClass && superClass.prototype, { constructor: { value: subClass, enumerable: false, writable: true, configurable: true } });
      if (superClass) Object.setPrototypeOf ? Object.setPrototypeOf(subClass, superClass) : subClass.__proto__ = superClass;
    }
    var CODE93 = (function(_Barcode) {
      _inherits(CODE932, _Barcode);
      function CODE932(data, options) {
        _classCallCheck(this, CODE932);
        return _possibleConstructorReturn(this, (CODE932.__proto__ || Object.getPrototypeOf(CODE932)).call(this, data, options));
      }
      _createClass(CODE932, [{
        key: "valid",
        value: function valid() {
          return /^[0-9A-Z\-. $/+%]+$/.test(this.data);
        }
      }, {
        key: "encode",
        value: function encode() {
          var symbols = this.data.split("").flatMap(function(c) {
            return _constants.MULTI_SYMBOLS[c] || c;
          });
          var encoded = symbols.map(function(s) {
            return CODE932.getEncoding(s);
          }).join("");
          var csumC = CODE932.checksum(symbols, 20);
          var csumK = CODE932.checksum(symbols.concat(csumC), 15);
          return {
            text: this.text,
            data: (
              // Add the start bits
              CODE932.getEncoding("ÿ") + // Add the encoded bits
              encoded + // Add the checksum
              CODE932.getEncoding(csumC) + CODE932.getEncoding(csumK) + // Add the stop bits
              CODE932.getEncoding("ÿ") + // Add the termination bit
              "1"
            )
          };
        }
        // Get the binary encoding of a symbol
      }], [{
        key: "getEncoding",
        value: function getEncoding(symbol) {
          return _constants.BINARIES[CODE932.symbolValue(symbol)];
        }
        // Get the symbol for a symbol value
      }, {
        key: "getSymbol",
        value: function getSymbol(symbolValue) {
          return _constants.SYMBOLS[symbolValue];
        }
        // Get the symbol value of a symbol
      }, {
        key: "symbolValue",
        value: function symbolValue(symbol) {
          return _constants.SYMBOLS.indexOf(symbol);
        }
        // Calculate a checksum symbol
      }, {
        key: "checksum",
        value: function checksum(symbols, maxWeight) {
          var csum = symbols.slice().reverse().reduce(function(sum, symbol, idx) {
            var weight = idx % maxWeight + 1;
            return sum + CODE932.symbolValue(symbol) * weight;
          }, 0);
          return CODE932.getSymbol(csum % 47);
        }
      }]);
      return CODE932;
    })(_Barcode3.default);
    exports.default = CODE93;
  }
});

// ../../node_modules/.pnpm/jsbarcode@3.12.3/node_modules/jsbarcode/bin/barcodes/CODE93/CODE93FullASCII.js
var require_CODE93FullASCII = __commonJS({
  "../../node_modules/.pnpm/jsbarcode@3.12.3/node_modules/jsbarcode/bin/barcodes/CODE93/CODE93FullASCII.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", {
      value: true
    });
    var _createClass = /* @__PURE__ */ (function() {
      function defineProperties(target, props) {
        for (var i = 0; i < props.length; i++) {
          var descriptor = props[i];
          descriptor.enumerable = descriptor.enumerable || false;
          descriptor.configurable = true;
          if ("value" in descriptor) descriptor.writable = true;
          Object.defineProperty(target, descriptor.key, descriptor);
        }
      }
      return function(Constructor, protoProps, staticProps) {
        if (protoProps) defineProperties(Constructor.prototype, protoProps);
        if (staticProps) defineProperties(Constructor, staticProps);
        return Constructor;
      };
    })();
    var _CODE2 = require_CODE93();
    var _CODE3 = _interopRequireDefault(_CODE2);
    function _interopRequireDefault(obj) {
      return obj && obj.__esModule ? obj : { default: obj };
    }
    function _classCallCheck(instance, Constructor) {
      if (!(instance instanceof Constructor)) {
        throw new TypeError("Cannot call a class as a function");
      }
    }
    function _possibleConstructorReturn(self, call) {
      if (!self) {
        throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
      }
      return call && (typeof call === "object" || typeof call === "function") ? call : self;
    }
    function _inherits(subClass, superClass) {
      if (typeof superClass !== "function" && superClass !== null) {
        throw new TypeError("Super expression must either be null or a function, not " + typeof superClass);
      }
      subClass.prototype = Object.create(superClass && superClass.prototype, { constructor: { value: subClass, enumerable: false, writable: true, configurable: true } });
      if (superClass) Object.setPrototypeOf ? Object.setPrototypeOf(subClass, superClass) : subClass.__proto__ = superClass;
    }
    var CODE93FullASCII = (function(_CODE) {
      _inherits(CODE93FullASCII2, _CODE);
      function CODE93FullASCII2(data, options) {
        _classCallCheck(this, CODE93FullASCII2);
        return _possibleConstructorReturn(this, (CODE93FullASCII2.__proto__ || Object.getPrototypeOf(CODE93FullASCII2)).call(this, data, options));
      }
      _createClass(CODE93FullASCII2, [{
        key: "valid",
        value: function valid() {
          return /^[\x00-\x7f]+$/.test(this.data);
        }
      }]);
      return CODE93FullASCII2;
    })(_CODE3.default);
    exports.default = CODE93FullASCII;
  }
});

// ../../node_modules/.pnpm/jsbarcode@3.12.3/node_modules/jsbarcode/bin/barcodes/CODE93/index.js
var require_CODE932 = __commonJS({
  "../../node_modules/.pnpm/jsbarcode@3.12.3/node_modules/jsbarcode/bin/barcodes/CODE93/index.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", {
      value: true
    });
    exports.CODE93FullASCII = exports.CODE93 = void 0;
    var _CODE = require_CODE93();
    var _CODE2 = _interopRequireDefault(_CODE);
    var _CODE93FullASCII = require_CODE93FullASCII();
    var _CODE93FullASCII2 = _interopRequireDefault(_CODE93FullASCII);
    function _interopRequireDefault(obj) {
      return obj && obj.__esModule ? obj : { default: obj };
    }
    exports.CODE93 = _CODE2.default;
    exports.CODE93FullASCII = _CODE93FullASCII2.default;
  }
});

// ../../node_modules/.pnpm/jsbarcode@3.12.3/node_modules/jsbarcode/bin/barcodes/GenericBarcode/index.js
var require_GenericBarcode = __commonJS({
  "../../node_modules/.pnpm/jsbarcode@3.12.3/node_modules/jsbarcode/bin/barcodes/GenericBarcode/index.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", {
      value: true
    });
    exports.GenericBarcode = void 0;
    var _createClass = /* @__PURE__ */ (function() {
      function defineProperties(target, props) {
        for (var i = 0; i < props.length; i++) {
          var descriptor = props[i];
          descriptor.enumerable = descriptor.enumerable || false;
          descriptor.configurable = true;
          if ("value" in descriptor) descriptor.writable = true;
          Object.defineProperty(target, descriptor.key, descriptor);
        }
      }
      return function(Constructor, protoProps, staticProps) {
        if (protoProps) defineProperties(Constructor.prototype, protoProps);
        if (staticProps) defineProperties(Constructor, staticProps);
        return Constructor;
      };
    })();
    var _Barcode2 = require_Barcode();
    var _Barcode3 = _interopRequireDefault(_Barcode2);
    function _interopRequireDefault(obj) {
      return obj && obj.__esModule ? obj : { default: obj };
    }
    function _classCallCheck(instance, Constructor) {
      if (!(instance instanceof Constructor)) {
        throw new TypeError("Cannot call a class as a function");
      }
    }
    function _possibleConstructorReturn(self, call) {
      if (!self) {
        throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
      }
      return call && (typeof call === "object" || typeof call === "function") ? call : self;
    }
    function _inherits(subClass, superClass) {
      if (typeof superClass !== "function" && superClass !== null) {
        throw new TypeError("Super expression must either be null or a function, not " + typeof superClass);
      }
      subClass.prototype = Object.create(superClass && superClass.prototype, { constructor: { value: subClass, enumerable: false, writable: true, configurable: true } });
      if (superClass) Object.setPrototypeOf ? Object.setPrototypeOf(subClass, superClass) : subClass.__proto__ = superClass;
    }
    var GenericBarcode = (function(_Barcode) {
      _inherits(GenericBarcode2, _Barcode);
      function GenericBarcode2(data, options) {
        _classCallCheck(this, GenericBarcode2);
        return _possibleConstructorReturn(this, (GenericBarcode2.__proto__ || Object.getPrototypeOf(GenericBarcode2)).call(this, data, options));
      }
      _createClass(GenericBarcode2, [{
        key: "encode",
        value: function encode() {
          return {
            data: "10101010101010101010101010101010101010101",
            text: this.text
          };
        }
        // Resturn true/false if the string provided is valid for this encoder
      }, {
        key: "valid",
        value: function valid() {
          return true;
        }
      }]);
      return GenericBarcode2;
    })(_Barcode3.default);
    exports.GenericBarcode = GenericBarcode;
  }
});

// ../../node_modules/.pnpm/jsbarcode@3.12.3/node_modules/jsbarcode/bin/barcodes/index.js
var require_barcodes = __commonJS({
  "../../node_modules/.pnpm/jsbarcode@3.12.3/node_modules/jsbarcode/bin/barcodes/index.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", {
      value: true
    });
    var _CODE = require_CODE39();
    var _CODE2 = require_CODE1282();
    var _EAN_UPC = require_EAN_UPC();
    var _ITF = require_ITF2();
    var _MSI = require_MSI2();
    var _pharmacode = require_pharmacode();
    var _codabar = require_codabar();
    var _CODE3 = require_CODE932();
    var _GenericBarcode = require_GenericBarcode();
    exports.default = {
      CODE39: _CODE.CODE39,
      CODE128: _CODE2.CODE128,
      CODE128A: _CODE2.CODE128A,
      CODE128B: _CODE2.CODE128B,
      CODE128C: _CODE2.CODE128C,
      EAN13: _EAN_UPC.EAN13,
      EAN8: _EAN_UPC.EAN8,
      EAN5: _EAN_UPC.EAN5,
      EAN2: _EAN_UPC.EAN2,
      UPC: _EAN_UPC.UPC,
      UPCE: _EAN_UPC.UPCE,
      ITF14: _ITF.ITF14,
      ITF: _ITF.ITF,
      MSI: _MSI.MSI,
      MSI10: _MSI.MSI10,
      MSI11: _MSI.MSI11,
      MSI1010: _MSI.MSI1010,
      MSI1110: _MSI.MSI1110,
      pharmacode: _pharmacode.pharmacode,
      codabar: _codabar.codabar,
      CODE93: _CODE3.CODE93,
      CODE93FullASCII: _CODE3.CODE93FullASCII,
      GenericBarcode: _GenericBarcode.GenericBarcode
    };
  }
});

// ../../node_modules/.pnpm/jsbarcode@3.12.3/node_modules/jsbarcode/bin/help/merge.js
var require_merge = __commonJS({
  "../../node_modules/.pnpm/jsbarcode@3.12.3/node_modules/jsbarcode/bin/help/merge.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", {
      value: true
    });
    var _extends = Object.assign || function(target) {
      for (var i = 1; i < arguments.length; i++) {
        var source = arguments[i];
        for (var key in source) {
          if (Object.prototype.hasOwnProperty.call(source, key)) {
            target[key] = source[key];
          }
        }
      }
      return target;
    };
    exports.default = function(old, replaceObj) {
      return _extends({}, old, replaceObj);
    };
  }
});

// ../../node_modules/.pnpm/jsbarcode@3.12.3/node_modules/jsbarcode/bin/help/linearizeEncodings.js
var require_linearizeEncodings = __commonJS({
  "../../node_modules/.pnpm/jsbarcode@3.12.3/node_modules/jsbarcode/bin/help/linearizeEncodings.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", {
      value: true
    });
    exports.default = linearizeEncodings;
    function linearizeEncodings(encodings) {
      var linearEncodings = [];
      function nextLevel(encoded) {
        if (Array.isArray(encoded)) {
          for (var i = 0; i < encoded.length; i++) {
            nextLevel(encoded[i]);
          }
        } else {
          encoded.text = encoded.text || "";
          encoded.data = encoded.data || "";
          linearEncodings.push(encoded);
        }
      }
      nextLevel(encodings);
      return linearEncodings;
    }
  }
});

// ../../node_modules/.pnpm/jsbarcode@3.12.3/node_modules/jsbarcode/bin/help/fixOptions.js
var require_fixOptions = __commonJS({
  "../../node_modules/.pnpm/jsbarcode@3.12.3/node_modules/jsbarcode/bin/help/fixOptions.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", {
      value: true
    });
    exports.default = fixOptions;
    function fixOptions(options) {
      options.marginTop = options.marginTop || options.margin;
      options.marginBottom = options.marginBottom || options.margin;
      options.marginRight = options.marginRight || options.margin;
      options.marginLeft = options.marginLeft || options.margin;
      return options;
    }
  }
});

// ../../node_modules/.pnpm/jsbarcode@3.12.3/node_modules/jsbarcode/bin/help/optionsFromStrings.js
var require_optionsFromStrings = __commonJS({
  "../../node_modules/.pnpm/jsbarcode@3.12.3/node_modules/jsbarcode/bin/help/optionsFromStrings.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", {
      value: true
    });
    exports.default = optionsFromStrings;
    function optionsFromStrings(options) {
      var intOptions = ["width", "height", "textMargin", "fontSize", "margin", "marginTop", "marginBottom", "marginLeft", "marginRight"];
      for (var intOption in intOptions) {
        if (intOptions.hasOwnProperty(intOption)) {
          intOption = intOptions[intOption];
          if (typeof options[intOption] === "string") {
            options[intOption] = parseInt(options[intOption], 10);
          }
        }
      }
      if (typeof options["displayValue"] === "string") {
        options["displayValue"] = options["displayValue"] != "false";
      }
      return options;
    }
  }
});

// ../../node_modules/.pnpm/jsbarcode@3.12.3/node_modules/jsbarcode/bin/options/defaults.js
var require_defaults = __commonJS({
  "../../node_modules/.pnpm/jsbarcode@3.12.3/node_modules/jsbarcode/bin/options/defaults.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", {
      value: true
    });
    var defaults = {
      width: 2,
      height: 100,
      format: "auto",
      displayValue: true,
      fontOptions: "",
      font: "monospace",
      text: void 0,
      textAlign: "center",
      textPosition: "bottom",
      textMargin: 2,
      fontSize: 20,
      background: "#ffffff",
      lineColor: "#000000",
      margin: 10,
      marginTop: void 0,
      marginBottom: void 0,
      marginLeft: void 0,
      marginRight: void 0,
      valid: function valid() {
      }
    };
    exports.default = defaults;
  }
});

// ../../node_modules/.pnpm/jsbarcode@3.12.3/node_modules/jsbarcode/bin/help/getOptionsFromElement.js
var require_getOptionsFromElement = __commonJS({
  "../../node_modules/.pnpm/jsbarcode@3.12.3/node_modules/jsbarcode/bin/help/getOptionsFromElement.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", {
      value: true
    });
    var _optionsFromStrings = require_optionsFromStrings();
    var _optionsFromStrings2 = _interopRequireDefault(_optionsFromStrings);
    var _defaults = require_defaults();
    var _defaults2 = _interopRequireDefault(_defaults);
    function _interopRequireDefault(obj) {
      return obj && obj.__esModule ? obj : { default: obj };
    }
    function getOptionsFromElement(element) {
      var options = {};
      for (var property in _defaults2.default) {
        if (_defaults2.default.hasOwnProperty(property)) {
          if (element.hasAttribute("jsbarcode-" + property.toLowerCase())) {
            options[property] = element.getAttribute("jsbarcode-" + property.toLowerCase());
          }
          if (element.hasAttribute("data-" + property.toLowerCase())) {
            options[property] = element.getAttribute("data-" + property.toLowerCase());
          }
        }
      }
      options["value"] = element.getAttribute("jsbarcode-value") || element.getAttribute("data-value");
      options = (0, _optionsFromStrings2.default)(options);
      return options;
    }
    exports.default = getOptionsFromElement;
  }
});

// ../../node_modules/.pnpm/jsbarcode@3.12.3/node_modules/jsbarcode/bin/renderers/shared.js
var require_shared = __commonJS({
  "../../node_modules/.pnpm/jsbarcode@3.12.3/node_modules/jsbarcode/bin/renderers/shared.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", {
      value: true
    });
    exports.getTotalWidthOfEncodings = exports.calculateEncodingAttributes = exports.getBarcodePadding = exports.getEncodingHeight = exports.getMaximumHeightOfEncodings = void 0;
    var _merge = require_merge();
    var _merge2 = _interopRequireDefault(_merge);
    function _interopRequireDefault(obj) {
      return obj && obj.__esModule ? obj : { default: obj };
    }
    function getEncodingHeight(encoding, options) {
      return options.height + (options.displayValue && encoding.text.length > 0 ? options.fontSize + options.textMargin : 0) + options.marginTop + options.marginBottom;
    }
    function getBarcodePadding(textWidth, barcodeWidth, options) {
      if (options.displayValue && barcodeWidth < textWidth) {
        if (options.textAlign == "center") {
          return Math.floor((textWidth - barcodeWidth) / 2);
        } else if (options.textAlign == "left") {
          return 0;
        } else if (options.textAlign == "right") {
          return Math.floor(textWidth - barcodeWidth);
        }
      }
      return 0;
    }
    function calculateEncodingAttributes(encodings, barcodeOptions, context) {
      for (var i = 0; i < encodings.length; i++) {
        var encoding = encodings[i];
        var options = (0, _merge2.default)(barcodeOptions, encoding.options);
        var textWidth;
        if (options.displayValue) {
          textWidth = messureText(encoding.text, options, context);
        } else {
          textWidth = 0;
        }
        var barcodeWidth = encoding.data.length * options.width;
        encoding.width = Math.ceil(Math.max(textWidth, barcodeWidth));
        encoding.height = getEncodingHeight(encoding, options);
        encoding.barcodePadding = getBarcodePadding(textWidth, barcodeWidth, options);
      }
    }
    function getTotalWidthOfEncodings(encodings) {
      var totalWidth = 0;
      for (var i = 0; i < encodings.length; i++) {
        totalWidth += encodings[i].width;
      }
      return totalWidth;
    }
    function getMaximumHeightOfEncodings(encodings) {
      var maxHeight = 0;
      for (var i = 0; i < encodings.length; i++) {
        if (encodings[i].height > maxHeight) {
          maxHeight = encodings[i].height;
        }
      }
      return maxHeight;
    }
    function messureText(string, options, context) {
      var ctx;
      if (context) {
        ctx = context;
      } else if (typeof document !== "undefined") {
        ctx = document.createElement("canvas").getContext("2d");
      } else {
        return 0;
      }
      ctx.font = options.fontOptions + " " + options.fontSize + "px " + options.font;
      var measureTextResult = ctx.measureText(string);
      if (!measureTextResult) {
        return 0;
      }
      var size = measureTextResult.width;
      return size;
    }
    exports.getMaximumHeightOfEncodings = getMaximumHeightOfEncodings;
    exports.getEncodingHeight = getEncodingHeight;
    exports.getBarcodePadding = getBarcodePadding;
    exports.calculateEncodingAttributes = calculateEncodingAttributes;
    exports.getTotalWidthOfEncodings = getTotalWidthOfEncodings;
  }
});

// ../../node_modules/.pnpm/jsbarcode@3.12.3/node_modules/jsbarcode/bin/renderers/canvas.js
var require_canvas = __commonJS({
  "../../node_modules/.pnpm/jsbarcode@3.12.3/node_modules/jsbarcode/bin/renderers/canvas.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", {
      value: true
    });
    var _createClass = /* @__PURE__ */ (function() {
      function defineProperties(target, props) {
        for (var i = 0; i < props.length; i++) {
          var descriptor = props[i];
          descriptor.enumerable = descriptor.enumerable || false;
          descriptor.configurable = true;
          if ("value" in descriptor) descriptor.writable = true;
          Object.defineProperty(target, descriptor.key, descriptor);
        }
      }
      return function(Constructor, protoProps, staticProps) {
        if (protoProps) defineProperties(Constructor.prototype, protoProps);
        if (staticProps) defineProperties(Constructor, staticProps);
        return Constructor;
      };
    })();
    var _merge = require_merge();
    var _merge2 = _interopRequireDefault(_merge);
    var _shared = require_shared();
    function _interopRequireDefault(obj) {
      return obj && obj.__esModule ? obj : { default: obj };
    }
    function _classCallCheck(instance, Constructor) {
      if (!(instance instanceof Constructor)) {
        throw new TypeError("Cannot call a class as a function");
      }
    }
    var CanvasRenderer = (function() {
      function CanvasRenderer2(canvas, encodings, options) {
        _classCallCheck(this, CanvasRenderer2);
        this.canvas = canvas;
        this.encodings = encodings;
        this.options = options;
      }
      _createClass(CanvasRenderer2, [{
        key: "render",
        value: function render() {
          if (!this.canvas.getContext) {
            throw new Error("The browser does not support canvas.");
          }
          this.prepareCanvas();
          for (var i = 0; i < this.encodings.length; i++) {
            var encodingOptions = (0, _merge2.default)(this.options, this.encodings[i].options);
            this.drawCanvasBarcode(encodingOptions, this.encodings[i]);
            this.drawCanvasText(encodingOptions, this.encodings[i]);
            this.moveCanvasDrawing(this.encodings[i]);
          }
          this.restoreCanvas();
        }
      }, {
        key: "prepareCanvas",
        value: function prepareCanvas() {
          var ctx = this.canvas.getContext("2d");
          ctx.save();
          (0, _shared.calculateEncodingAttributes)(this.encodings, this.options, ctx);
          var totalWidth = (0, _shared.getTotalWidthOfEncodings)(this.encodings);
          var maxHeight = (0, _shared.getMaximumHeightOfEncodings)(this.encodings);
          this.canvas.width = totalWidth + this.options.marginLeft + this.options.marginRight;
          this.canvas.height = maxHeight;
          ctx.clearRect(0, 0, this.canvas.width, this.canvas.height);
          if (this.options.background) {
            ctx.fillStyle = this.options.background;
            ctx.fillRect(0, 0, this.canvas.width, this.canvas.height);
          }
          ctx.translate(this.options.marginLeft, 0);
        }
      }, {
        key: "drawCanvasBarcode",
        value: function drawCanvasBarcode(options, encoding) {
          var ctx = this.canvas.getContext("2d");
          var binary = encoding.data;
          var yFrom;
          if (options.textPosition == "top") {
            yFrom = options.marginTop + options.fontSize + options.textMargin;
          } else {
            yFrom = options.marginTop;
          }
          ctx.fillStyle = options.lineColor;
          for (var b = 0; b < binary.length; b++) {
            var x = b * options.width + encoding.barcodePadding;
            if (binary[b] === "1") {
              ctx.fillRect(x, yFrom, options.width, options.height);
            } else if (binary[b]) {
              ctx.fillRect(x, yFrom, options.width, options.height * binary[b]);
            }
          }
        }
      }, {
        key: "drawCanvasText",
        value: function drawCanvasText(options, encoding) {
          var ctx = this.canvas.getContext("2d");
          var font = options.fontOptions + " " + options.fontSize + "px " + options.font;
          if (options.displayValue) {
            var x, y;
            if (options.textPosition == "top") {
              y = options.marginTop + options.fontSize - options.textMargin;
            } else {
              y = options.height + options.textMargin + options.marginTop + options.fontSize;
            }
            ctx.font = font;
            if (options.textAlign == "left" || encoding.barcodePadding > 0) {
              x = 0;
              ctx.textAlign = "left";
            } else if (options.textAlign == "right") {
              x = encoding.width - 1;
              ctx.textAlign = "right";
            } else {
              x = encoding.width / 2;
              ctx.textAlign = "center";
            }
            ctx.fillText(encoding.text, x, y);
          }
        }
      }, {
        key: "moveCanvasDrawing",
        value: function moveCanvasDrawing(encoding) {
          var ctx = this.canvas.getContext("2d");
          ctx.translate(encoding.width, 0);
        }
      }, {
        key: "restoreCanvas",
        value: function restoreCanvas() {
          var ctx = this.canvas.getContext("2d");
          ctx.restore();
        }
      }]);
      return CanvasRenderer2;
    })();
    exports.default = CanvasRenderer;
  }
});

// ../../node_modules/.pnpm/jsbarcode@3.12.3/node_modules/jsbarcode/bin/renderers/svg.js
var require_svg = __commonJS({
  "../../node_modules/.pnpm/jsbarcode@3.12.3/node_modules/jsbarcode/bin/renderers/svg.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", {
      value: true
    });
    var _createClass = /* @__PURE__ */ (function() {
      function defineProperties(target, props) {
        for (var i = 0; i < props.length; i++) {
          var descriptor = props[i];
          descriptor.enumerable = descriptor.enumerable || false;
          descriptor.configurable = true;
          if ("value" in descriptor) descriptor.writable = true;
          Object.defineProperty(target, descriptor.key, descriptor);
        }
      }
      return function(Constructor, protoProps, staticProps) {
        if (protoProps) defineProperties(Constructor.prototype, protoProps);
        if (staticProps) defineProperties(Constructor, staticProps);
        return Constructor;
      };
    })();
    var _merge = require_merge();
    var _merge2 = _interopRequireDefault(_merge);
    var _shared = require_shared();
    function _interopRequireDefault(obj) {
      return obj && obj.__esModule ? obj : { default: obj };
    }
    function _classCallCheck(instance, Constructor) {
      if (!(instance instanceof Constructor)) {
        throw new TypeError("Cannot call a class as a function");
      }
    }
    var svgns = "http://www.w3.org/2000/svg";
    var SVGRenderer = (function() {
      function SVGRenderer2(svg, encodings, options) {
        _classCallCheck(this, SVGRenderer2);
        this.svg = svg;
        this.encodings = encodings;
        this.options = options;
        this.document = options.xmlDocument || document;
      }
      _createClass(SVGRenderer2, [{
        key: "render",
        value: function render() {
          var currentX = this.options.marginLeft;
          this.prepareSVG();
          for (var i = 0; i < this.encodings.length; i++) {
            var encoding = this.encodings[i];
            var encodingOptions = (0, _merge2.default)(this.options, encoding.options);
            var group = this.createGroup(currentX, encodingOptions.marginTop, this.svg);
            this.setGroupOptions(group, encodingOptions);
            this.drawSvgBarcode(group, encodingOptions, encoding);
            this.drawSVGText(group, encodingOptions, encoding);
            currentX += encoding.width;
          }
        }
      }, {
        key: "prepareSVG",
        value: function prepareSVG() {
          while (this.svg.firstChild) {
            this.svg.removeChild(this.svg.firstChild);
          }
          (0, _shared.calculateEncodingAttributes)(this.encodings, this.options);
          var totalWidth = (0, _shared.getTotalWidthOfEncodings)(this.encodings);
          var maxHeight = (0, _shared.getMaximumHeightOfEncodings)(this.encodings);
          var width = totalWidth + this.options.marginLeft + this.options.marginRight;
          this.setSvgAttributes(width, maxHeight);
          if (this.options.background) {
            this.drawRect(0, 0, width, maxHeight, this.svg).setAttribute("fill", this.options.background);
          }
        }
      }, {
        key: "drawSvgBarcode",
        value: function drawSvgBarcode(parent, options, encoding) {
          var binary = encoding.data;
          var yFrom;
          if (options.textPosition == "top") {
            yFrom = options.fontSize + options.textMargin;
          } else {
            yFrom = 0;
          }
          var barWidth = 0;
          var x = 0;
          for (var b = 0; b < binary.length; b++) {
            x = b * options.width + encoding.barcodePadding;
            if (binary[b] === "1") {
              barWidth++;
            } else if (barWidth > 0) {
              this.drawRect(x - options.width * barWidth, yFrom, options.width * barWidth, options.height, parent);
              barWidth = 0;
            }
          }
          if (barWidth > 0) {
            this.drawRect(x - options.width * (barWidth - 1), yFrom, options.width * barWidth, options.height, parent);
          }
        }
      }, {
        key: "drawSVGText",
        value: function drawSVGText(parent, options, encoding) {
          var textElem = this.document.createElementNS(svgns, "text");
          if (options.displayValue) {
            var x, y;
            textElem.setAttribute("font-family", options.font);
            textElem.setAttribute("font-size", options.fontSize);
            if (options.fontOptions.includes("bold")) {
              textElem.setAttribute("font-weight", "bold");
            }
            if (options.fontOptions.includes("italic")) {
              textElem.setAttribute("font-style", "italic");
            }
            if (options.textPosition == "top") {
              y = options.fontSize - options.textMargin;
            } else {
              y = options.height + options.textMargin + options.fontSize;
            }
            if (options.textAlign == "left" || encoding.barcodePadding > 0) {
              x = 0;
              textElem.setAttribute("text-anchor", "start");
            } else if (options.textAlign == "right") {
              x = encoding.width - 1;
              textElem.setAttribute("text-anchor", "end");
            } else {
              x = encoding.width / 2;
              textElem.setAttribute("text-anchor", "middle");
            }
            textElem.setAttribute("x", x);
            textElem.setAttribute("y", y);
            textElem.appendChild(this.document.createTextNode(encoding.text));
            parent.appendChild(textElem);
          }
        }
      }, {
        key: "setSvgAttributes",
        value: function setSvgAttributes(width, height) {
          var svg = this.svg;
          svg.setAttribute("width", width + "px");
          svg.setAttribute("height", height + "px");
          svg.setAttribute("x", "0px");
          svg.setAttribute("y", "0px");
          svg.setAttribute("viewBox", "0 0 " + width + " " + height);
          svg.setAttribute("xmlns", svgns);
          svg.setAttribute("version", "1.1");
        }
      }, {
        key: "createGroup",
        value: function createGroup(x, y, parent) {
          var group = this.document.createElementNS(svgns, "g");
          group.setAttribute("transform", "translate(" + x + ", " + y + ")");
          parent.appendChild(group);
          return group;
        }
      }, {
        key: "setGroupOptions",
        value: function setGroupOptions(group, options) {
          group.setAttribute("fill", options.lineColor);
        }
      }, {
        key: "drawRect",
        value: function drawRect(x, y, width, height, parent) {
          var rect = this.document.createElementNS(svgns, "rect");
          rect.setAttribute("x", x);
          rect.setAttribute("y", y);
          rect.setAttribute("width", width);
          rect.setAttribute("height", height);
          parent.appendChild(rect);
          return rect;
        }
      }]);
      return SVGRenderer2;
    })();
    exports.default = SVGRenderer;
  }
});

// ../../node_modules/.pnpm/jsbarcode@3.12.3/node_modules/jsbarcode/bin/renderers/object.js
var require_object = __commonJS({
  "../../node_modules/.pnpm/jsbarcode@3.12.3/node_modules/jsbarcode/bin/renderers/object.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", {
      value: true
    });
    var _createClass = /* @__PURE__ */ (function() {
      function defineProperties(target, props) {
        for (var i = 0; i < props.length; i++) {
          var descriptor = props[i];
          descriptor.enumerable = descriptor.enumerable || false;
          descriptor.configurable = true;
          if ("value" in descriptor) descriptor.writable = true;
          Object.defineProperty(target, descriptor.key, descriptor);
        }
      }
      return function(Constructor, protoProps, staticProps) {
        if (protoProps) defineProperties(Constructor.prototype, protoProps);
        if (staticProps) defineProperties(Constructor, staticProps);
        return Constructor;
      };
    })();
    function _classCallCheck(instance, Constructor) {
      if (!(instance instanceof Constructor)) {
        throw new TypeError("Cannot call a class as a function");
      }
    }
    var ObjectRenderer = (function() {
      function ObjectRenderer2(object, encodings, options) {
        _classCallCheck(this, ObjectRenderer2);
        this.object = object;
        this.encodings = encodings;
        this.options = options;
      }
      _createClass(ObjectRenderer2, [{
        key: "render",
        value: function render() {
          this.object.encodings = this.encodings;
        }
      }]);
      return ObjectRenderer2;
    })();
    exports.default = ObjectRenderer;
  }
});

// ../../node_modules/.pnpm/jsbarcode@3.12.3/node_modules/jsbarcode/bin/renderers/index.js
var require_renderers = __commonJS({
  "../../node_modules/.pnpm/jsbarcode@3.12.3/node_modules/jsbarcode/bin/renderers/index.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", {
      value: true
    });
    var _canvas = require_canvas();
    var _canvas2 = _interopRequireDefault(_canvas);
    var _svg = require_svg();
    var _svg2 = _interopRequireDefault(_svg);
    var _object = require_object();
    var _object2 = _interopRequireDefault(_object);
    function _interopRequireDefault(obj) {
      return obj && obj.__esModule ? obj : { default: obj };
    }
    exports.default = { CanvasRenderer: _canvas2.default, SVGRenderer: _svg2.default, ObjectRenderer: _object2.default };
  }
});

// ../../node_modules/.pnpm/jsbarcode@3.12.3/node_modules/jsbarcode/bin/exceptions/exceptions.js
var require_exceptions = __commonJS({
  "../../node_modules/.pnpm/jsbarcode@3.12.3/node_modules/jsbarcode/bin/exceptions/exceptions.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", {
      value: true
    });
    function _classCallCheck(instance, Constructor) {
      if (!(instance instanceof Constructor)) {
        throw new TypeError("Cannot call a class as a function");
      }
    }
    function _possibleConstructorReturn(self, call) {
      if (!self) {
        throw new ReferenceError("this hasn't been initialised - super() hasn't been called");
      }
      return call && (typeof call === "object" || typeof call === "function") ? call : self;
    }
    function _inherits(subClass, superClass) {
      if (typeof superClass !== "function" && superClass !== null) {
        throw new TypeError("Super expression must either be null or a function, not " + typeof superClass);
      }
      subClass.prototype = Object.create(superClass && superClass.prototype, { constructor: { value: subClass, enumerable: false, writable: true, configurable: true } });
      if (superClass) Object.setPrototypeOf ? Object.setPrototypeOf(subClass, superClass) : subClass.__proto__ = superClass;
    }
    var InvalidInputException = (function(_Error) {
      _inherits(InvalidInputException2, _Error);
      function InvalidInputException2(symbology, input) {
        _classCallCheck(this, InvalidInputException2);
        var _this = _possibleConstructorReturn(this, (InvalidInputException2.__proto__ || Object.getPrototypeOf(InvalidInputException2)).call(this));
        _this.name = "InvalidInputException";
        _this.symbology = symbology;
        _this.input = input;
        _this.message = '"' + _this.input + '" is not a valid input for ' + _this.symbology;
        return _this;
      }
      return InvalidInputException2;
    })(Error);
    var InvalidElementException = (function(_Error2) {
      _inherits(InvalidElementException2, _Error2);
      function InvalidElementException2() {
        _classCallCheck(this, InvalidElementException2);
        var _this2 = _possibleConstructorReturn(this, (InvalidElementException2.__proto__ || Object.getPrototypeOf(InvalidElementException2)).call(this));
        _this2.name = "InvalidElementException";
        _this2.message = "Not supported type to render on";
        return _this2;
      }
      return InvalidElementException2;
    })(Error);
    var NoElementException = (function(_Error3) {
      _inherits(NoElementException2, _Error3);
      function NoElementException2() {
        _classCallCheck(this, NoElementException2);
        var _this3 = _possibleConstructorReturn(this, (NoElementException2.__proto__ || Object.getPrototypeOf(NoElementException2)).call(this));
        _this3.name = "NoElementException";
        _this3.message = "No element to render on.";
        return _this3;
      }
      return NoElementException2;
    })(Error);
    exports.InvalidInputException = InvalidInputException;
    exports.InvalidElementException = InvalidElementException;
    exports.NoElementException = NoElementException;
  }
});

// ../../node_modules/.pnpm/jsbarcode@3.12.3/node_modules/jsbarcode/bin/help/getRenderProperties.js
var require_getRenderProperties = __commonJS({
  "../../node_modules/.pnpm/jsbarcode@3.12.3/node_modules/jsbarcode/bin/help/getRenderProperties.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", {
      value: true
    });
    var _typeof = typeof Symbol === "function" && typeof Symbol.iterator === "symbol" ? function(obj) {
      return typeof obj;
    } : function(obj) {
      return obj && typeof Symbol === "function" && obj.constructor === Symbol && obj !== Symbol.prototype ? "symbol" : typeof obj;
    };
    var _getOptionsFromElement = require_getOptionsFromElement();
    var _getOptionsFromElement2 = _interopRequireDefault(_getOptionsFromElement);
    var _renderers = require_renderers();
    var _renderers2 = _interopRequireDefault(_renderers);
    var _exceptions = require_exceptions();
    function _interopRequireDefault(obj) {
      return obj && obj.__esModule ? obj : { default: obj };
    }
    function getRenderProperties(element) {
      if (typeof element === "string") {
        return querySelectedRenderProperties(element);
      } else if (Array.isArray(element)) {
        var returnArray = [];
        for (var i = 0; i < element.length; i++) {
          returnArray.push(getRenderProperties(element[i]));
        }
        return returnArray;
      } else if (typeof HTMLCanvasElement !== "undefined" && element instanceof HTMLImageElement) {
        return newCanvasRenderProperties(element);
      } else if (element && element.nodeName && element.nodeName.toLowerCase() === "svg" || typeof SVGElement !== "undefined" && element instanceof SVGElement) {
        return {
          element,
          options: (0, _getOptionsFromElement2.default)(element),
          renderer: _renderers2.default.SVGRenderer
        };
      } else if (typeof HTMLCanvasElement !== "undefined" && element instanceof HTMLCanvasElement) {
        return {
          element,
          options: (0, _getOptionsFromElement2.default)(element),
          renderer: _renderers2.default.CanvasRenderer
        };
      } else if (element && element.getContext) {
        return {
          element,
          renderer: _renderers2.default.CanvasRenderer
        };
      } else if (element && (typeof element === "undefined" ? "undefined" : _typeof(element)) === "object" && !element.nodeName) {
        return {
          element,
          renderer: _renderers2.default.ObjectRenderer
        };
      } else {
        throw new _exceptions.InvalidElementException();
      }
    }
    function querySelectedRenderProperties(string) {
      var selector = document.querySelectorAll(string);
      if (selector.length === 0) {
        return void 0;
      } else {
        var returnArray = [];
        for (var i = 0; i < selector.length; i++) {
          returnArray.push(getRenderProperties(selector[i]));
        }
        return returnArray;
      }
    }
    function newCanvasRenderProperties(imgElement) {
      var canvas = document.createElement("canvas");
      return {
        element: canvas,
        options: (0, _getOptionsFromElement2.default)(imgElement),
        renderer: _renderers2.default.CanvasRenderer,
        afterRender: function afterRender() {
          imgElement.setAttribute("src", canvas.toDataURL());
        }
      };
    }
    exports.default = getRenderProperties;
  }
});

// ../../node_modules/.pnpm/jsbarcode@3.12.3/node_modules/jsbarcode/bin/exceptions/ErrorHandler.js
var require_ErrorHandler = __commonJS({
  "../../node_modules/.pnpm/jsbarcode@3.12.3/node_modules/jsbarcode/bin/exceptions/ErrorHandler.js"(exports) {
    "use strict";
    Object.defineProperty(exports, "__esModule", {
      value: true
    });
    var _createClass = /* @__PURE__ */ (function() {
      function defineProperties(target, props) {
        for (var i = 0; i < props.length; i++) {
          var descriptor = props[i];
          descriptor.enumerable = descriptor.enumerable || false;
          descriptor.configurable = true;
          if ("value" in descriptor) descriptor.writable = true;
          Object.defineProperty(target, descriptor.key, descriptor);
        }
      }
      return function(Constructor, protoProps, staticProps) {
        if (protoProps) defineProperties(Constructor.prototype, protoProps);
        if (staticProps) defineProperties(Constructor, staticProps);
        return Constructor;
      };
    })();
    function _classCallCheck(instance, Constructor) {
      if (!(instance instanceof Constructor)) {
        throw new TypeError("Cannot call a class as a function");
      }
    }
    var ErrorHandler = (function() {
      function ErrorHandler2(api) {
        _classCallCheck(this, ErrorHandler2);
        this.api = api;
      }
      _createClass(ErrorHandler2, [{
        key: "handleCatch",
        value: function handleCatch(e) {
          if (e.name === "InvalidInputException") {
            if (this.api._options.valid !== this.api._defaults.valid) {
              this.api._options.valid(false);
            } else {
              throw e.message;
            }
          } else {
            throw e;
          }
          this.api.render = function() {
          };
        }
      }, {
        key: "wrapBarcodeCall",
        value: function wrapBarcodeCall(func) {
          try {
            var result = func.apply(void 0, arguments);
            this.api._options.valid(true);
            return result;
          } catch (e) {
            this.handleCatch(e);
            return this.api;
          }
        }
      }]);
      return ErrorHandler2;
    })();
    exports.default = ErrorHandler;
  }
});

// ../../node_modules/.pnpm/jsbarcode@3.12.3/node_modules/jsbarcode/bin/JsBarcode.js
var require_JsBarcode = __commonJS({
  "../../node_modules/.pnpm/jsbarcode@3.12.3/node_modules/jsbarcode/bin/JsBarcode.js"(exports, module2) {
    "use strict";
    var _barcodes = require_barcodes();
    var _barcodes2 = _interopRequireDefault(_barcodes);
    var _merge = require_merge();
    var _merge2 = _interopRequireDefault(_merge);
    var _linearizeEncodings = require_linearizeEncodings();
    var _linearizeEncodings2 = _interopRequireDefault(_linearizeEncodings);
    var _fixOptions = require_fixOptions();
    var _fixOptions2 = _interopRequireDefault(_fixOptions);
    var _getRenderProperties = require_getRenderProperties();
    var _getRenderProperties2 = _interopRequireDefault(_getRenderProperties);
    var _optionsFromStrings = require_optionsFromStrings();
    var _optionsFromStrings2 = _interopRequireDefault(_optionsFromStrings);
    var _ErrorHandler = require_ErrorHandler();
    var _ErrorHandler2 = _interopRequireDefault(_ErrorHandler);
    var _exceptions = require_exceptions();
    var _defaults = require_defaults();
    var _defaults2 = _interopRequireDefault(_defaults);
    function _interopRequireDefault(obj) {
      return obj && obj.__esModule ? obj : { default: obj };
    }
    var API = function API2() {
    };
    var JsBarcode2 = function JsBarcode3(element, text, options) {
      var api = new API();
      if (typeof element === "undefined") {
        throw Error("No element to render on was provided.");
      }
      api._renderProperties = (0, _getRenderProperties2.default)(element);
      api._encodings = [];
      api._options = _defaults2.default;
      api._errorHandler = new _ErrorHandler2.default(api);
      if (typeof text !== "undefined") {
        options = options || {};
        if (!options.format) {
          options.format = autoSelectBarcode();
        }
        api.options(options)[options.format](text, options).render();
      }
      return api;
    };
    JsBarcode2.getModule = function(name2) {
      return _barcodes2.default[name2];
    };
    for (name in _barcodes2.default) {
      if (_barcodes2.default.hasOwnProperty(name)) {
        registerBarcode(_barcodes2.default, name);
      }
    }
    var name;
    function registerBarcode(barcodes, name2) {
      API.prototype[name2] = API.prototype[name2.toUpperCase()] = API.prototype[name2.toLowerCase()] = function(text, options) {
        var api = this;
        return api._errorHandler.wrapBarcodeCall(function() {
          options.text = typeof options.text === "undefined" ? void 0 : "" + options.text;
          var newOptions = (0, _merge2.default)(api._options, options);
          newOptions = (0, _optionsFromStrings2.default)(newOptions);
          var Encoder = barcodes[name2];
          var encoded = encode(text, Encoder, newOptions);
          api._encodings.push(encoded);
          return api;
        });
      };
    }
    function encode(text, Encoder, options) {
      text = "" + text;
      var encoder = new Encoder(text, options);
      if (!encoder.valid()) {
        throw new _exceptions.InvalidInputException(encoder.constructor.name, text);
      }
      var encoded = encoder.encode();
      encoded = (0, _linearizeEncodings2.default)(encoded);
      for (var i = 0; i < encoded.length; i++) {
        encoded[i].options = (0, _merge2.default)(options, encoded[i].options);
      }
      return encoded;
    }
    function autoSelectBarcode() {
      if (_barcodes2.default["CODE128"]) {
        return "CODE128";
      }
      return Object.keys(_barcodes2.default)[0];
    }
    API.prototype.options = function(options) {
      this._options = (0, _merge2.default)(this._options, options);
      return this;
    };
    API.prototype.blank = function(size) {
      var zeroes = new Array(size + 1).join("0");
      this._encodings.push({ data: zeroes });
      return this;
    };
    API.prototype.init = function() {
      if (!this._renderProperties) {
        return;
      }
      if (!Array.isArray(this._renderProperties)) {
        this._renderProperties = [this._renderProperties];
      }
      var renderProperty;
      for (var i in this._renderProperties) {
        renderProperty = this._renderProperties[i];
        var options = (0, _merge2.default)(this._options, renderProperty.options);
        if (options.format == "auto") {
          options.format = autoSelectBarcode();
        }
        this._errorHandler.wrapBarcodeCall(function() {
          var text = options.value;
          var Encoder = _barcodes2.default[options.format.toUpperCase()];
          var encoded = encode(text, Encoder, options);
          render(renderProperty, encoded, options);
        });
      }
    };
    API.prototype.render = function() {
      if (!this._renderProperties) {
        throw new _exceptions.NoElementException();
      }
      if (Array.isArray(this._renderProperties)) {
        for (var i = 0; i < this._renderProperties.length; i++) {
          render(this._renderProperties[i], this._encodings, this._options);
        }
      } else {
        render(this._renderProperties, this._encodings, this._options);
      }
      return this;
    };
    API.prototype._defaults = _defaults2.default;
    function render(renderProperties, encodings, options) {
      encodings = (0, _linearizeEncodings2.default)(encodings);
      for (var i = 0; i < encodings.length; i++) {
        encodings[i].options = (0, _merge2.default)(options, encodings[i].options);
        (0, _fixOptions2.default)(encodings[i].options);
      }
      (0, _fixOptions2.default)(options);
      var Renderer = renderProperties.renderer;
      var renderer = new Renderer(renderProperties.element, encodings, options);
      renderer.render();
      if (renderProperties.afterRender) {
        renderProperties.afterRender();
      }
    }
    if (typeof window !== "undefined") {
      window.JsBarcode = JsBarcode2;
    }
    if (typeof jQuery !== "undefined") {
      jQuery.fn.JsBarcode = function(content, options) {
        var elementArray = [];
        jQuery(this).each(function() {
          elementArray.push(this);
        });
        return JsBarcode2(elementArray, content, options);
      };
    }
    module2.exports = JsBarcode2;
  }
});

// src/client-entry.jsx
var client_entry_exports = {};
__export(client_entry_exports, {
  apply: () => apply,
  inject: () => inject
});
module.exports = __toCommonJS(client_entry_exports);

// src/shared/runtime.mjs
var RPC_NAMESPACE = "local-erp-v100";
var PROTOCOL_VERSION = 4;

// src/client-entry.jsx
var import_react3 = __toESM(require("react"), 1);

// src/client/react-localized.jsx
var react_localized_exports = {};
__export(react_localized_exports, {
  TranslationContext: () => TranslationContext,
  default: () => react_localized_default
});
var import_react = __toESM(require("react"), 1);
__reExport(react_localized_exports, require("react"));
var TranslationContext = (0, import_react.createContext)((label) => label);
var identity = (label) => label;
function NativeElement({ tag, domProps = {}, children = [] }) {
  const translator = (0, import_react.useContext)(TranslationContext), translate = (label) => translator(label) ?? label, props = { ...domProps };
  for (const key of ["title", "placeholder", "aria-label", "alt"]) if (typeof props[key] === "string") props[key] = translate(props[key]);
  if (tag === "option" && props.value == null && children.every((v) => typeof v === "string" || typeof v === "number")) props.value = children.join("");
  const text = (child) => typeof child === "string" && tag !== "style" && tag !== "script" ? translate(child) : Array.isArray(child) ? child.map(text) : child;
  if (props["data-erp-source"] || tag === "dd") return import_react.default.createElement(TranslationContext.Provider, { value: identity }, import_react.default.createElement(tag, props, ...children));
  return import_react.default.createElement(tag, props, ...children.map(text));
}
var react_localized_default = { ...import_react.default, createElement(type, props, ...children) {
  return typeof type === "string" ? import_react.default.createElement(NativeElement, { tag: type, domProps: props, children, key: props?.key }) : import_react.default.createElement(type, props, ...children);
} };

// src/shared/dates.mjs
function localDate(value2 = /* @__PURE__ */ new Date()) {
  if (!value2) return "";
  if (typeof value2 === "string" && /^\d{4}-\d{2}-\d{2}$/.test(value2)) return value2;
  const date = value2 instanceof Date ? value2 : new Date(value2);
  return Number.isFinite(date.getTime()) ? [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"), String(date.getDate()).padStart(2, "0")].join("-") : "";
}

// src/client/components.jsx
var uid = (prefix) => `${prefix}-${globalThis.crypto?.randomUUID?.() || `${Date.now()}-${Math.random().toString(36).slice(2)}`}`;
var number = (v) => v === "" || v == null ? null : Number(v);
var fmt = (v, d = 0) => v == null || v === "" ? "暂无数据" : Number.isFinite(Number(v)) ? Number(v).toLocaleString("zh-CN", { maximumFractionDigits: d }) : String(v);
var money = (v, c = "CNY") => v == null ? "暂无数据" : `${c} ${fmt(v, 2)}`;
var value = (v) => v == null || v === "" ? "—" : typeof v === "object" ? JSON.stringify(v) : String(v);
var dateNow = () => localDate();
function Button({ children, primary = false, danger = false, source = false, ...props }) {
  return /* @__PURE__ */ react_localized_default.createElement("button", { "data-erp-source": source || void 0, className: `derp-button${primary ? " primary" : ""}${danger ? " danger" : ""}`, type: "button", ...props }, children);
}
function Field({ label, children, wide = false }) {
  const generated = (0, react_localized_exports.useId)(), isControl = (child) => react_localized_default.isValidElement(child) && ["input", "select", "textarea"].includes(typeof child.type === "string" ? child.type : child.props.tag), control = react_localized_default.Children.toArray(children).find(isControl), id = control?.props.id || control?.props.domProps?.id || generated, content = react_localized_default.Children.map(children, (child) => isControl(child) ? react_localized_default.cloneElement(child, typeof child.type === "string" ? { id } : { domProps: { ...child.props.domProps, id } }) : child);
  return /* @__PURE__ */ react_localized_default.createElement("div", { className: `derp-field${wide ? " wide" : ""}` }, /* @__PURE__ */ react_localized_default.createElement("label", { htmlFor: id }, label), content);
}
function Input({ label, type = "text", value: value2 = "", onChange, ...rest }) {
  return /* @__PURE__ */ react_localized_default.createElement(Field, { label }, /* @__PURE__ */ react_localized_default.createElement("input", { "aria-label": label, type, value: value2 ?? "", onChange: (e) => onChange(e.target.value), ...rest }));
}
var systemOptionFields = /* @__PURE__ */ new Set(["状态", "产品类型", "品牌状态", "供应商状态", "采购状态", "采购币种", "成本币种", "仓位类型", "管理状态", "发货类型", "订单状态", "在途状态", "配对状态", "币种", "时间范围", "自动同步", "同步数据"]);
function Select({ label, value: value2 = "", onChange, options = [], empty = "全部", sourceOptions = false, ...rest }) {
  return /* @__PURE__ */ react_localized_default.createElement(Field, { label }, /* @__PURE__ */ react_localized_default.createElement("select", { "aria-label": label, value: value2 ?? "", onChange: (e) => onChange(e.target.value), ...rest }, /* @__PURE__ */ react_localized_default.createElement("option", { value: "" }, empty), options.map((o) => {
    const source = sourceOptions || typeof o === "object" && o.source || !(systemOptionFields.has(label) || typeof o === "object" && o.system);
    return /* @__PURE__ */ react_localized_default.createElement("option", { key: typeof o === "string" ? o : o.value, value: typeof o === "string" ? o : o.value, "data-erp-source": source || void 0 }, typeof o === "string" ? o : o.label);
  })));
}
function Card({ title, children, actions, wide = false, sourceTitle = false }) {
  return /* @__PURE__ */ react_localized_default.createElement("section", { className: `derp-card${wide ? " wide" : ""}` }, /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-card-title" }, /* @__PURE__ */ react_localized_default.createElement("h2", { "data-erp-source": sourceTitle || void 0 }, title), actions), children);
}
function Empty({ children = "暂无数据", action }) {
  return /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-empty" }, /* @__PURE__ */ react_localized_default.createElement("span", { className: "derp-empty-icon" }, "▣"), /* @__PURE__ */ react_localized_default.createElement("p", null, children), action);
}
function Kpis({ items, missing = "暂无数据" }) {
  return /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-kpis" }, items.map(([label, note, caption]) => /* @__PURE__ */ react_localized_default.createElement("section", { key: label }, /* @__PURE__ */ react_localized_default.createElement("span", null, label), /* @__PURE__ */ react_localized_default.createElement("strong", { "data-erp-source": note != null || void 0 }, note == null ? missing : note), caption && /* @__PURE__ */ react_localized_default.createElement("small", null, caption))));
}
function Badge({ children }) {
  return /* @__PURE__ */ react_localized_default.createElement("span", { className: `derp-badge ${/完成|启用|在售|已配对/.test(String(children)) ? "good" : /停用|不可售|不可用|归档|异常|作废/.test(String(children)) ? "bad" : "wait"}` }, children || "—");
}
function Checkbox({ checked, onChange, indeterminate = false, label, disabled }) {
  const ref = (0, react_localized_exports.useRef)(null);
  (0, react_localized_exports.useEffect)(() => {
    if (ref.current) ref.current.indeterminate = indeterminate;
  }, [indeterminate]);
  return /* @__PURE__ */ react_localized_default.createElement("input", { ref, type: "checkbox", checked, disabled, "aria-label": label, onChange });
}
function Table({ label, rows = [], columns = [], query = "", onQuery, emptyAction, page = 1, onPage, selection, onSelection }) {
  const shown = rows.filter((r) => !query || JSON.stringify(r).toLowerCase().includes(query.toLowerCase()));
  const count = shown.length, pages = Math.max(1, Math.ceil(count / 20)), current = Math.min(page, pages), slice = shown.slice((current - 1) * 20, current * 20);
  const selected = new Set(selection || []), all = shown.length > 0 && shown.every((r) => selected.has(r.id)), some = shown.some((r) => selected.has(r.id));
  return /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-table-wrap" }, onQuery && /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-table-search" }, /* @__PURE__ */ react_localized_default.createElement("input", { "aria-label": "搜索当前列表", placeholder: "搜索编号、名称或 SKU", value: query, onChange: (e) => onQuery(e.target.value) }), /* @__PURE__ */ react_localized_default.createElement("span", null, "共 ", count, " 条")), /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-table-scroll" }, /* @__PURE__ */ react_localized_default.createElement("table", { className: "derp-table", "aria-label": label }, /* @__PURE__ */ react_localized_default.createElement("thead", null, /* @__PURE__ */ react_localized_default.createElement("tr", null, onSelection && /* @__PURE__ */ react_localized_default.createElement("th", { className: "check" }, /* @__PURE__ */ react_localized_default.createElement(Checkbox, { label: "勾选筛选结果", checked: all, indeterminate: !all && some, onChange: () => onSelection(all ? [...selected].filter((id) => !shown.some((r) => r.id === id)) : [.../* @__PURE__ */ new Set([...selected, ...shown.map((r) => r.id)])]) })), columns.map((c) => /* @__PURE__ */ react_localized_default.createElement("th", { key: c.key }, c.label)))), /* @__PURE__ */ react_localized_default.createElement("tbody", null, slice.map((row, i) => /* @__PURE__ */ react_localized_default.createElement("tr", { key: row.id || `${row.storeId}|${row.asin || row.sku || i}`, className: selected.has(row.id) ? "selected" : "" }, onSelection && /* @__PURE__ */ react_localized_default.createElement("td", null, /* @__PURE__ */ react_localized_default.createElement(Checkbox, { label: `勾选 ${row.sku || row.name || row.id}`, checked: selected.has(row.id), onChange: () => onSelection(selected.has(row.id) ? [...selected].filter((x) => x !== row.id) : [...selected, row.id]) })), columns.map((c) => /* @__PURE__ */ react_localized_default.createElement("td", { key: c.key, "data-erp-source": !/action|operation/i.test(c.key) || void 0 }, c.render ? c.render(row) : value(row[c.key])))))))), !count && /* @__PURE__ */ react_localized_default.createElement(Empty, { action: emptyAction }), /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-pagination" }, /* @__PURE__ */ react_localized_default.createElement("span", null, "共 ", count, " 条 · 20 条/页"), /* @__PURE__ */ react_localized_default.createElement(Button, { disabled: current <= 1, onClick: () => onPage?.(current - 1) }, "上一页"), /* @__PURE__ */ react_localized_default.createElement("b", null, current, " / ", pages), /* @__PURE__ */ react_localized_default.createElement(Button, { disabled: current >= pages, onClick: () => onPage?.(current + 1) }, "下一页")));
}
function Details({ rows }) {
  return /* @__PURE__ */ react_localized_default.createElement("dl", { className: "derp-details" }, rows.map(([label, v]) => /* @__PURE__ */ react_localized_default.createElement("div", { key: label }, /* @__PURE__ */ react_localized_default.createElement("dt", null, label), /* @__PURE__ */ react_localized_default.createElement("dd", null, value(v)))));
}
function Tabs({ items, active, onChange }) {
  return /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-subtabs" }, items.map(([id, title]) => /* @__PURE__ */ react_localized_default.createElement(Button, { key: id, primary: active === id, onClick: () => onChange(id) }, title)));
}
function ErrorBox({ error, onClose }) {
  const [dismissed, setDismissed] = (0, react_localized_exports.useState)(null);
  return error && dismissed !== error ? /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-error", role: "alert" }, /* @__PURE__ */ react_localized_default.createElement("span", null, error.code && /* @__PURE__ */ react_localized_default.createElement("b", null, error.code, " · "), error.message || String(error)), /* @__PURE__ */ react_localized_default.createElement("button", { type: "button", "aria-label": "关闭错误提示", onClick: () => {
    setDismissed(error);
    onClose?.();
  } }, "×")) : null;
}
function DownloadButton({ rows, name = "ERP数据.csv" }) {
  return /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => {
    const keys = [...new Set(rows.flatMap((r) => Object.keys(r).filter((k) => typeof r[k] !== "object")))];
    const csv2 = "\uFEFF" + [keys, ...rows.map((r) => keys.map((k) => r[k] ?? ""))].map((row) => row.map((v) => `"${String(v).replaceAll('"', '""')}"`).join(",")).join("\r\n");
    const url = URL.createObjectURL(new Blob([csv2], { type: "text/csv;charset=utf-8" }));
    const a = document.createElement("a");
    a.href = url;
    a.download = name;
    a.click();
    URL.revokeObjectURL(url);
  } }, "导出 CSV");
}

// src/shared/calendar.mjs
function dueCalendarEvents(business, today = localDate()) {
  return (business.calendarEvents || []).filter((e) => !e.completed && e.remindDate && e.remindDate <= today).sort((a, b) => a.remindDate.localeCompare(b.remindDate) || a.title.localeCompare(b.title));
}

// src/client/BusinessCalendar.jsx
function BusinessCalendar({ business, mutate, go, autoEvents = [], month: initialMonth, onMonth }) {
  const [editor, setEditor] = (0, react_localized_exports.useState)(null), [error, setError] = (0, react_localized_exports.useState)(""), [busy, setBusy] = (0, react_localized_exports.useState)(false), month = initialMonth || dateNow().slice(0, 7), start = /* @__PURE__ */ new Date(month + "-01T12:00:00"), days = new Date(start.getFullYear(), start.getMonth() + 1, 0).getDate(), offset = (start.getDay() + 6) % 7, events = business.calendarEvents || [];
  const open = (event) => {
    setError("");
    setEditor(event || { id: uid("calendar"), title: "", content: "", date: dateNow(), remindDate: dateNow(), completed: false });
  };
  const perform = async (operation) => {
    setBusy(true);
    setError("");
    try {
      const ok = await mutate(operation, { throwOnError: true });
      if (ok) setEditor(null);
      else setError("未保存，请核对页面错误后重试");
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };
  return /* @__PURE__ */ react_localized_default.createElement(react_localized_default.Fragment, null, /* @__PURE__ */ react_localized_default.createElement(Card, { title: "业务日历", wide: true, actions: /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-toolbar" }, /* @__PURE__ */ react_localized_default.createElement(Input, { label: "日历月份", type: "month", required: true, value: month, onChange: (v) => {
    if (v) onMonth?.(v);
  } }), /* @__PURE__ */ react_localized_default.createElement(Button, { primary: true, onClick: () => open() }, "新增日历事项")) }, /* @__PURE__ */ react_localized_default.createElement("p", { className: "derp-hint" }, "点击日期添加事项，点击事项编辑。提醒只设置日期；打开插件时汇总当天和逾期未完成事项。"), /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-calendar" }, ["一", "二", "三", "四", "五", "六", "日"].map((day) => /* @__PURE__ */ react_localized_default.createElement("b", { key: day }, day)), Array.from({ length: offset }, (_, i) => /* @__PURE__ */ react_localized_default.createElement("div", { key: "blank" + i, className: "blank" })), Array.from({ length: days }, (_, i) => {
    const date = month + "-" + String(i + 1).padStart(2, "0");
    return /* @__PURE__ */ react_localized_default.createElement("div", { key: date, className: date === dateNow() ? "today" : "" }, /* @__PURE__ */ react_localized_default.createElement(Button, { "aria-label": `添加 ${date} 事项`, onClick: () => open({ id: uid("calendar"), title: "", content: "", date, remindDate: date, completed: false }) }, i + 1, " ＋"), events.filter((e) => e.date === date).map((e) => /* @__PURE__ */ react_localized_default.createElement(Button, { key: e.id, className: `derp-calendar-event ${e.completed ? "completed" : ""}`, onClick: () => open(e) }, e.completed ? "✓ " : e.remindDate && e.remindDate <= dateNow() ? "● " : "", e.title)), autoEvents.filter((e) => String(e.date).slice(0, 10) === date).map((e, n) => /* @__PURE__ */ react_localized_default.createElement(Button, { key: "auto" + n, title: "来自业务单据，点击查看来源", onClick: () => go(e.target) }, e.title, " ↗")));
  }))), editor && /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-product-overlay" }, /* @__PURE__ */ react_localized_default.createElement("section", { className: "derp-card derp-product-dialog", role: "dialog", "aria-modal": "true", "aria-label": "编辑日历事项" }, /* @__PURE__ */ react_localized_default.createElement("h2", null, events.some((e) => e.id === editor.id) ? "编辑日历事项" : "新增日历事项"), /* @__PURE__ */ react_localized_default.createElement("form", { onSubmit: (e) => {
    e.preventDefault();
    perform({ type: "calendarEvent", action: "save", record: editor });
  } }, /* @__PURE__ */ react_localized_default.createElement("fieldset", { className: "derp-action-scope", disabled: busy }, /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-form" }, /* @__PURE__ */ react_localized_default.createElement(Input, { label: "事项名称", required: true, maxLength: 120, value: editor.title, onChange: (v) => setEditor({ ...editor, title: v }) }), /* @__PURE__ */ react_localized_default.createElement(Input, { label: "事项日期", required: true, type: "date", value: editor.date, onChange: (v) => setEditor({ ...editor, date: v }) }), /* @__PURE__ */ react_localized_default.createElement(Input, { label: "提醒日期（留空不提醒）", type: "date", value: editor.remindDate, onChange: (v) => setEditor({ ...editor, remindDate: v }) }), /* @__PURE__ */ react_localized_default.createElement("label", { className: "derp-purchase-check" }, /* @__PURE__ */ react_localized_default.createElement("input", { type: "checkbox", checked: editor.completed, onChange: (e) => setEditor({ ...editor, completed: e.target.checked }) }), "已完成"), /* @__PURE__ */ react_localized_default.createElement(Field, { label: "事项内容", wide: true }, /* @__PURE__ */ react_localized_default.createElement("textarea", { "aria-label": "事项内容", rows: "5", maxLength: 4e3, value: editor.content, onChange: (e) => setEditor({ ...editor, content: e.target.value }) }))), error && /* @__PURE__ */ react_localized_default.createElement(ErrorBox, { error: { message: error }, onClose: () => setError("") }), /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-toolbar" }, /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => setEditor(null) }, "取消"), events.some((e) => e.id === editor.id) && /* @__PURE__ */ react_localized_default.createElement(Button, { danger: true, onClick: () => setEditor({ ...editor, confirmDelete: !editor.confirmDelete }) }, "删除事项"), editor.confirmDelete && /* @__PURE__ */ react_localized_default.createElement(Button, { danger: true, onClick: () => perform({ type: "calendarEvent", action: "delete", id: editor.id, expectedUpdated: editor.updated }) }, "确认删除此事项"), /* @__PURE__ */ react_localized_default.createElement(Button, { primary: true, type: "submit" }, "保存事项")))))));
}
var openingChecked = false;
function claimOpeningReminder() {
  if (openingChecked) return false;
  try {
    if (sessionStorage.getItem("olda.erp.opening-reminders") === "1") return false;
    sessionStorage.setItem("olda.erp.opening-reminders", "1");
  } catch {
  }
  openingChecked = true;
  return true;
}
function OpeningReminders({ business, loaded, mutate, go }) {
  const checked = (0, react_localized_exports.useRef)(false), [ids, setIds] = (0, react_localized_exports.useState)(null), [error, setError] = (0, react_localized_exports.useState)(""), [busy, setBusy] = (0, react_localized_exports.useState)(false);
  (0, react_localized_exports.useEffect)(() => {
    if (!loaded || checked.current) return;
    checked.current = true;
    if (!claimOpeningReminder()) return;
    const due = dueCalendarEvents(business);
    if (due.length) setIds(due.map((e) => e.id));
  }, [loaded, business]);
  const rows = dueCalendarEvents(business).filter((e) => ids?.includes(e.id));
  if (!ids || !rows.length) return null;
  return /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-product-overlay" }, /* @__PURE__ */ react_localized_default.createElement("section", { className: "derp-card derp-product-dialog", role: "dialog", "aria-modal": "true", "aria-label": "业务日历提醒" }, /* @__PURE__ */ react_localized_default.createElement("h2", null, "业务日历提醒 · ", rows.length, " 项"), /* @__PURE__ */ react_localized_default.createElement("p", null, "当天及逾期未完成事项。本次打开插件仅提示一次。"), /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-reminder-list" }, rows.map((e) => /* @__PURE__ */ react_localized_default.createElement("article", { key: e.id }, /* @__PURE__ */ react_localized_default.createElement("div", null, /* @__PURE__ */ react_localized_default.createElement("strong", null, e.title), /* @__PURE__ */ react_localized_default.createElement("small", null, "提醒 ", e.remindDate, " · 事项 ", e.date, e.remindDate < dateNow() ? " · 已逾期" : ""), /* @__PURE__ */ react_localized_default.createElement("p", null, e.content)), /* @__PURE__ */ react_localized_default.createElement(Button, { disabled: busy, onClick: async () => {
    setBusy(true);
    setError("");
    try {
      await mutate({ type: "calendarEvent", action: "complete", id: e.id, expectedUpdated: e.updated, completed: true }, { throwOnError: true });
    } catch (cause) {
      setError(cause.message);
    } finally {
      setBusy(false);
    }
  } }, "标为已完成")))), error && /* @__PURE__ */ react_localized_default.createElement(ErrorBox, { error: { message: error }, onClose: () => setError("") }), /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-toolbar" }, /* @__PURE__ */ react_localized_default.createElement(Button, { disabled: busy, onClick: () => {
    setIds(null);
    go({ module: "home", route: "home" });
  } }, "查看业务日历"), /* @__PURE__ */ react_localized_default.createElement(Button, { primary: true, disabled: busy, onClick: () => setIds(null) }, "知道了"))));
}

// src/client/StoredImage.jsx
var MediaContext = (0, react_localized_exports.createContext)(null);
function StoredImage({ src, ...props }) {
  const call = (0, react_localized_exports.useContext)(MediaContext), [data, setData] = (0, react_localized_exports.useState)(""), [failed, setFailed] = (0, react_localized_exports.useState)(false), ref = (0, react_localized_exports.useRef)(null);
  (0, react_localized_exports.useEffect)(() => {
    setData("");
    setFailed(false);
    if (!src?.startsWith("erp-image:") || !call) return;
    let alive = true, started = false;
    const read = () => {
      if (started) return;
      started = true;
      call("media", { action: "read", id: src.slice(10) }).then((result) => {
        if (alive) setData(result.data);
      }).catch(() => {
        if (alive) setFailed(true);
      });
    };
    const observer = typeof IntersectionObserver === "function" ? new IntersectionObserver((entries) => {
      if (entries.some((e) => e.isIntersecting)) {
        read();
        observer.disconnect();
      }
    }, { rootMargin: "100px" }) : null;
    if (observer && ref.current) observer.observe(ref.current);
    else read();
    return () => {
      alive = false;
      observer?.disconnect();
    };
  }, [src, call]);
  const local = src?.startsWith("erp-image:");
  return /* @__PURE__ */ react_localized_default.createElement("img", { ref, ...props, src: local ? data || void 0 : src, alt: failed ? "图片读取失败" : props.alt, loading: "lazy" });
}

// src/shared/inventory.mjs
var isOverseas = (w) => w?.scope === "overseas" || ["overseas", "海外仓"].includes(w?.type);
var availableStock = (r) => Number(r.quantity || 0) - Number(r.locked || 0) - Number(r.defective || 0) - Number(r.pendingQuality || 0);
var stockObjectKey = (r) => JSON.stringify([r.sku, r.warehouseId, r.storeId || ""]);
var transitActive = (r) => ["在途", "运输中", "已发运", "待入库", "已到达"].includes(r.status);
function transitQuantity(rows, f = {}) {
  return (rows || []).filter((r) => transitActive(r) && (!f.sku || r.sku === f.sku) && (!f.warehouseId || (r.warehouseId || r.targetWarehouseId) === f.warehouseId) && (!f.storeId || r.storeId === f.storeId)).reduce((n, r) => n + Number(r.quantity || 0), 0);
}
function stockWarning(r, rule) {
  if (!rule || rule.enabled === false) return "未启用";
  return Number(r.quantity) === 0 ? "缺货" : Number(r.available) < Number(rule.safetyStock ?? rule.minimum ?? 0) ? "低库存" : "正常";
}
function locationMetrics(l, stocks) {
  const rows = stocks.filter((r) => r.warehouseId === l.warehouseId && r.locationId === l.id), used = rows.reduce((n, r) => n + Number(r.quantity || 0), 0), capacity = l.capacity == null ? null : Number(l.capacity);
  return { used, capacity, remaining: capacity == null ? null : Math.max(0, capacity - used), percent: capacity ? Math.min(100, used / capacity * 100) : null, occupancy: used === 0 ? "空闲" : capacity != null && used >= capacity ? "已满" : "已占用", skus: new Set(rows.map((r) => r.sku)).size };
}
function aggregate(members, id) {
  const r = { ...members[0], id, _members: members };
  for (const key of ["quantity", "available", "locked", "defective", "pendingQuality"]) r[key] = members.reduce((n, m) => n + Number(m[key] || 0), 0);
  for (const key of ["sourceIds", "batches", "stores", "warehouses"]) r[key] = [...new Set(members.flatMap((m) => m[key]))];
  r.warehouseName = [...new Set(members.map((m) => m.warehouseName))].join(" / ");
  r.storeId = r.stores.length === 1 ? r.stores[0] : "";
  r.receivedAt = members.map((m) => m.receivedAt).filter(Boolean).sort().at(-1) || "";
  const objects = [...new Map(members.map((m) => [stockObjectKey(m), m])).values()];
  r.inTransit = objects.reduce((n, m) => n + m.inTransit, 0);
  r.warning = objects.some((m) => m.warning === "缺货") ? "缺货" : objects.some((m) => m.warning === "低库存") ? "低库存" : objects.some((m) => m.warning === "正常") ? "正常" : "未启用";
  r.warnings = objects.filter((m) => ["缺货", "低库存"].includes(m.warning)).length;
  r.safetyStock = objects.length === 1 ? objects[0].safetyStock : null;
  return r;
}
function inventoryRows(b, scope = "local", options = {}) {
  const warehouses = (b.warehouses || []).filter((w) => isOverseas(w) === (scope === "overseas")), ids = new Set(warehouses.map((w) => w.id));
  const raw = (b.stocks || []).filter((r) => ids.has(r.warehouseId)).map((r) => {
    const p = (b.products || []).find((p2) => p2.sku === r.sku) || {}, w = warehouses.find((w2) => w2.id === r.warehouseId);
    return { ...p, ...r, id: r.id, name: p.name || r.sku, category: p.category, attribute: p.attribute, owner: p.owner, warehouseName: w.name, country: w.country, warehouseType: isOverseas(w) ? "海外仓" : "本地仓", available: availableStock(r), defective: Number(r.defective || 0), pendingQuality: Number(r.pendingQuality || 0), locked: Number(r.locked || 0), storeId: r.storeId || "", receivedAt: r.receivedAt || r.received || "", sourceIds: [r.id], batches: r.batch ? [r.batch] : [], stores: [r.storeId || ""], warehouses: [r.warehouseId] };
  });
  for (const r of raw) {
    const related = raw.filter((m) => stockObjectKey(m) === stockObjectKey(r)), rule = (b.reminders || []).find((v) => v.sku === r.sku && v.warehouseId === r.warehouseId && (v.storeId || "") === r.storeId) || (b.reminders || []).find((v) => v.sku === r.sku && v.warehouseId === r.warehouseId && !v.storeId);
    r.warning = stockWarning({ quantity: related.reduce((n, m) => n + Number(m.quantity), 0), available: related.reduce((n, m) => n + m.available, 0) }, rule);
    r.safetyStock = rule?.safetyStock ?? rule?.minimum;
    r.warnings = ["缺货", "低库存"].includes(r.warning) ? 1 : 0;
    r.inTransit = (b.transits || []).filter((t) => t.sku === r.sku && (t.warehouseId || t.targetWarehouseId) === r.warehouseId && (t.storeId || "") === r.storeId && transitActive(t)).reduce((n, t) => n + Number(t.quantity || 0), 0);
  }
  if (!options.merge && options.mode !== "sku") return raw;
  const groups2 = /* @__PURE__ */ new Map();
  for (const r of raw) {
    const key = options.mode === "sku" ? r.sku : stockObjectKey(r);
    groups2.set(key, [...groups2.get(key) || [], r]);
  }
  return [...groups2].map(([id, members]) => aggregate(members, id));
}
function filterInventory(rows, f = {}) {
  const q = String(f.query || "").trim().toLowerCase();
  const matches = (r) => (!f.missingDates || !r.receivedAt) && ["sku", "warehouseId", "storeId", "country", "category", "owner", "attribute", "warehouseType", "warning"].every((k) => !f[k] || r[k] === f[k]) && (!f.hideZero || Number(r.quantity) !== 0) && (!f.from || localDate(r.receivedAt) >= f.from) && (!f.to || !!r.receivedAt && localDate(r.receivedAt) <= f.to) && (!q || (f.queryField === "batch" ? [r.batch] : f.queryField ? [r[f.queryField]] : [r.sku, r.name, r.msku, r.fnsku, r.batch]).some((v) => String(v || "").toLowerCase().includes(q)));
  return rows.flatMap((r) => {
    if (!r._members) return matches(r) ? [r] : [];
    const members = r._members.filter(matches);
    return members.length ? [aggregate(members, r.id)] : [];
  });
}
function inventorySummary(rows) {
  return { quantity: rows.reduce((n, r) => n + Number(r.quantity || 0), 0), available: rows.reduce((n, r) => n + Number(r.available || 0), 0), locked: rows.reduce((n, r) => n + Number(r.locked || 0), 0), skus: new Set(rows.map((r) => r.sku)).size, warnings: rows.filter((r) => ["低库存", "缺货"].includes(r.warning)).length };
}

// src/client/routes.mjs
var specs = {
  products: [["products", "产品列表", 2], ["brands", "品牌列表", 2], ["pairing", "产品配对", 2], ["product-detail", "产品详情", 3, "products"], ["product-new", "新增产品", 3, "products"], ["product-variants", "新增多属性产品", 3, "products"], ["brand-detail", "品牌详情", 3, "brands"], ["brand-new", "新增品牌", 3, "brands"], ["pair-detail", "配对详情", 3, "pairing"], ["pair-new", "新增配对", 3, "pairing"]],
  procurement: [["purchases", "采购单", 2], ["suppliers", "供应商管理", 2], ["purchase-detail", "采购单详情", 3, "purchases"], ["purchase-new", "新建采购单", 3, "purchases"], ["purchase-receipt", "到货登记", 3, "purchases"], ["purchase-payment", "付款记录", 3, "purchases"], ["supplier-detail", "供应商详情", 3, "suppliers"], ["supplier-new", "新增供应商", 3, "suppliers"], ["supplier-edit", "编辑供应商", 3, "suppliers"]],
  orders: [["orders", "销售订单", 2], ["order-detail", "订单详情", 3, "orders"], ["order-fees", "订单费用", 3, "orders"], ["order-shipping", "收货与物流", 3, "orders"], ["order-notes", "备注与标记", 3, "orders"]],
  warehouse: [["warehouse-home", "仓库管理", 1], ["locations", "仓位管理", 2], ["warehouses", "仓库列表", 2], ["location-detail", "仓位详情", 3, "locations"], ["warehouse-detail", "仓库明细", 3, "warehouses"], ["warehouse-ledger", "仓库流水", 3, "warehouses"], ["movement-home", "出入库工作台", 2], ["outbound", "出库单", 3, "movement-home"], ["inbound", "入库单", 3, "movement-home"], ["stocktake", "盘点单", 3, "movement-home"], ["receipts", "收货单", 3, "movement-home"], ["outbound-detail", "出库单详情", 3, "outbound"], ["inbound-detail", "入库单详情", 3, "inbound"], ["stocktake-detail", "盘点单详情", 3, "stocktake"], ["receipts-detail", "收货单详情", 3, "receipts"]],
  inventory: [["inventory-overview", "库存概览", 2], ["inventory", "库存明细", 2], ["sku-detail", "SKU 库存详情", 3, "inventory"], ["warehouse-detail", "仓库库存详情", 3, "inventory"], ["inventory-ledger", "库存流水", 3, "inventory"], ["inventory-transit", "在途明细", 3, "inventory"], ["inventory-alerts", "库存预警设置", 3, "inventory"]],
  fba: [["fba-inventory", "FBA 库存明细", 2], ["fba-detail", "FBA 商品详情", 3, "fba-inventory"]],
  logistics: [["carriers", "物流商管理", 2], ["carrier-detail", "物流商详情", 3, "carriers"], ["channels", "物流渠道", 2], ["channel-detail", "渠道详情", 3, "channels"], ["estimate", "头程运费测算", 2]],
  settings: [["connection", "连接与同步", 2]]
};
var routes = [{ module: "home", id: "home", title: "首页", level: 1 }, ...Object.entries(specs).flatMap(([module2, rows]) => rows.map(([id, title, level, parent]) => ({ module: module2, id, title, level, parent })))];
var menus = [{ id: "products", title: "产品管理", module: "products", items: ["products", "brands", "pairing"] }, { id: "procurement", title: "采购", module: "procurement", items: ["purchases", "suppliers"] }, { id: "orders", title: "订单", module: "orders", items: ["orders"] }, { id: "local", title: "本地仓库", scope: "local", items: [["inventory", "inventory-overview"], ["inventory", "inventory"], ["warehouse", "warehouses"], ["warehouse", "locations"], ["warehouse", "movement-home"]] }, { id: "overseas", title: "海外仓库", scope: "overseas", items: [["inventory", "inventory-overview"], ["inventory", "inventory"], ["warehouse", "warehouses"], ["inventory", "inventory-transit"], ["fba", "fba-inventory"]] }, { id: "logistics", title: "物流", module: "logistics", items: ["carriers", "channels", "estimate"] }];
var movements = ["outbound", "inbound", "stocktake", "receipts"];
function businessNavigation() {
  return menus.map((menu) => ({ id: menu.id, title: menu.title, items: menu.items.flatMap((item) => {
    const [module2, route] = Array.isArray(item) ? item : [menu.module, item];
    const target = { module: module2, route, ...menu.scope ? { scope: menu.scope } : module2 === "fba" ? { scope: "overseas" } : {} };
    const entry = { id: routeKey(target), title: routes.find((row) => row.module === module2 && row.id === route).title, target };
    return [entry, ...route === "movement-home" ? movements.map((kind) => {
      const target2 = { module: "warehouse", route: kind, scope: "local" };
      return { id: routeKey(target2), title: routes.find((row) => row.module === "warehouse" && row.id === kind).title, target: target2 };
    }) : []];
  }) }));
}
var routeInfo = (t) => routes.find((r) => r.module === t.module && r.id === t.route) || routes[0];
function normalizeRoute(t = {}) {
  if (t.module === "warehouse" && t.scope === "overseas" && !["warehouse-home", "warehouses", "warehouse-detail", "warehouse-ledger"].includes(t.route)) return { module: "warehouse", route: "warehouses", scope: "overseas" };
  if (!routes.some((r) => r.module === t.module && r.id === t.route)) return { module: "home", route: "home" };
  return { ...t, ...["inventory", "warehouse"].includes(t.module) ? { scope: ["local", "overseas"].includes(t.scope) ? t.scope : "local" } : t.module === "fba" ? { scope: "overseas" } : {} };
}
function routeKey(t) {
  return [t.module, t.route, t.scope || "", typeof t.entity === "object" ? JSON.stringify(t.entity) : t.entity || ""].join("|");
}
var isOverseas2 = (w) => w?.scope === "overseas" || ["overseas", "海外仓"].includes(w?.type);
function platformRows(cache, resource, storeId) {
  return Object.values(cache?.stores || {}).filter((s) => !storeId || s.id === storeId).flatMap((s) => (s[resource] || []).map((r) => ({ ...r, storeId: s.id, store: s.name || s.id, marketplace: s.marketplace || "US" })));
}
function pairFor(pairs, row) {
  const platformId = row.platformId || row.id || row.msku || row.asin, sku = row.sellerSku || row.sku || row.msku;
  return (pairs || []).find((p) => p.storeId === row.storeId && (p.platformId === platformId || sku && (p.sellerSku === sku || p.platformId === `${row.storeId}:products:${sku}`)));
}
function homeMetrics(b = {}, cache = {}, filter = {}) {
  const products = (b.products || []).filter((p) => !filter.owner || p.owner === filter.owner);
  const skus = new Set(products.map((p) => p.sku));
  const orders = platformRows(cache, "orders", filter.storeId).filter((o) => {
    const date = localDate(o.ordered || o.date || o.purchaseDate || o.createdAt);
    return (!filter.from || date >= filter.from) && (!filter.to || date <= filter.to) && (!filter.currency || o.currency === filter.currency) && (!filter.owner || (o.items || []).some((i) => skus.has(i.sku) || skus.has(pairFor(b.pairs, { ...i, storeId: o.storeId })?.sku)));
  });
  const salesRows = orders.filter((o) => Number.isFinite(Number(o.total ?? o.amount ?? o.orderTotal)) && (o.total ?? o.amount ?? o.orderTotal) != null);
  const stocks = (b.stocks || []).filter((s) => (!filter.warehouseId || s.warehouseId === filter.warehouseId) && (!filter.storeId || s.storeId === filter.storeId) && (!filter.owner || skus.has(s.sku)));
  const sales = salesRows.length ? salesRows.reduce((s, o) => s + Number(o.total ?? o.amount ?? o.orderTotal), 0) : null;
  const byDay = {};
  for (const o of salesRows) {
    const d = localDate(o.ordered || o.date || o.purchaseDate || o.createdAt);
    byDay[d] = (byDay[d] || 0) + Number(o.total ?? o.amount ?? o.orderTotal);
  }
  const rank = {};
  for (const o of orders) for (const i of o.items || []) {
    const sku = pairFor(b.pairs, { ...i, storeId: o.storeId })?.sku || i.sku || i.msku || i.asin || "未配对";
    rank[sku] = (rank[sku] || 0) + Number(i.quantity ?? i.qty ?? 0);
  }
  const purchases = (b.purchases || []).filter((p) => !["已完成", "已作废"].includes(p.status) && (!filter.warehouseId || p.warehouseId === filter.warehouseId) && (!filter.owner || p.owner === filter.owner || p.buyer === filter.owner) && (!filter.storeId || p.storeId === filter.storeId));
  return { orders, orderCount: orders.length || null, sales, available: stocks.length ? stocks.reduce((s, r) => s + availableStock(r), 0) : null, stocks, purchases, trend: Object.entries(byDay).sort().map(([date, value2]) => ({ date, value: value2 })), rank: Object.entries(rank).sort((a, b2) => b2[1] - a[1]).slice(0, 5).map(([sku, quantity]) => ({ sku, quantity })), reminders: (b.reminders || []).filter((r) => r.enabled !== false && (!filter.storeId || !r.storeId || r.storeId === filter.storeId) && (!filter.warehouseId || r.warehouseId === filter.warehouseId) && (!filter.owner || skus.has(r.sku))), transits: (b.transits || []).filter((r) => (!filter.warehouseId || r.warehouseId === filter.warehouseId) && (!filter.storeId || r.storeId === filter.storeId)) };
}

// src/client/snapshot.mjs
var record = (value2) => !!value2 && typeof value2 === "object" && !Array.isArray(value2);
var revision = (value2) => Number.isSafeInteger(value2?.revision) && value2.revision >= 0 ? value2.revision : -1;
function activityRank(value2) {
  const times = ["startedAt", "finishedAt", "updatedAt", "time"].map((key) => Date.parse(value2?.[key] || "")).filter(Number.isFinite);
  return [times.length ? Math.max(...times) : -Infinity, value2?.finishedAt ? 1 : 0];
}
function mergeSnapshot(current = {}, incoming = {}) {
  if (current.runtime?.instanceId && incoming.runtime?.instanceId && current.runtime.instanceId !== incoming.runtime.instanceId) current = {};
  const next = { ...current, ...incoming.runtime ? { runtime: incoming.runtime } : {} };
  for (const key of ["business", "cache", "settings"]) if (record(incoming[key]) && (!record(current[key]) || revision(incoming[key]) >= revision(current[key]))) next[key] = incoming[key];
  const progress = new Map(Object.entries(record(current.sync) ? current.sync : {}));
  for (const [key, value2] of Object.entries(record(incoming.sync) ? incoming.sync : {})) {
    if (!record(value2)) continue;
    const before = progress.get(key), [oldTime, oldFinished] = activityRank(before), [newTime, newFinished] = activityRank(value2);
    if (!before || newTime > oldTime || newTime === oldTime && newFinished >= oldFinished) progress.set(key, value2);
  }
  next.sync = Object.fromEntries(progress);
  return next;
}

// src/host/normalize.mjs
var RESOURCES = Object.freeze(["products", "orders", "fba"]);
function dataError(code, message) {
  return Object.assign(new Error(message), { code });
}

// src/host/import.mjs
function parseDelimited(text) {
  if (typeof text !== "string" || text.length > 32 * 1024 * 1024) throw dataError("IMPORT_INVALID", "导入文件必须是小于 32 MB 的 CSV/TSV 文本");
  const source = text.replace(/^\uFEFF/, "");
  let inQuote = false;
  let tabs = 0;
  let commas = 0;
  for (const ch of source) {
    if (ch === '"') inQuote = !inQuote;
    if (!inQuote && (ch === "\n" || ch === "\r")) break;
    if (!inQuote && ch === "	") tabs++;
    if (!inQuote && ch === ",") commas++;
  }
  const separator = tabs > commas ? "	" : ",";
  const rows = [];
  let row = [];
  let cell = "";
  let quoted = false;
  let quoteEnded = false;
  function finishCell() {
    row.push(cell);
    cell = "";
    quoteEnded = false;
  }
  function finishRow() {
    finishCell();
    if (row.some((value2) => value2 !== "")) rows.push(row);
    row = [];
  }
  for (let i = 0; i < source.length; i++) {
    const ch = source[i];
    if (quoted) {
      if (ch === '"') {
        if (source[i + 1] === '"') {
          cell += '"';
          i++;
        } else {
          quoted = false;
          quoteEnded = true;
        }
      } else cell += ch;
    } else if (ch === '"') {
      if (cell || quoteEnded) throw dataError("IMPORT_INVALID", "引号必须从字段开头开始");
      quoted = true;
    } else if (ch === separator) finishCell();
    else if (ch === "\r" || ch === "\n") {
      if (ch === "\r" && source[i + 1] === "\n") i++;
      finishRow();
    } else {
      if (quoteEnded) throw dataError("IMPORT_INVALID", "结束引号后存在多余字符");
      cell += ch;
    }
  }
  if (quoted) throw dataError("IMPORT_INVALID", "CSV/TSV 引号未闭合");
  if (cell || row.length || quoteEnded) finishRow();
  return rows;
}

// src/shared/masters.mjs
var supplierFields = ["id", "code", "name", "warehouse", "contact", "phone", "email", "address", "scale", "level", "follow", "settlement", "settlementDescription", "paymentMethod", "bank", "account", "accountName", "status", "note"];
function parseSupplierImport(text, business) {
  const matrix = parseDelimited(text);
  if (matrix.length < 2 || matrix.length > 1001) throw Error("请导入1至1000条供应商");
  const keys = matrix[0].map((k) => k.trim());
  if (keys.some((k) => !supplierFields.includes(k)) || new Set(keys).size !== keys.length || !keys.includes("name")) throw Error("请使用供应商导入模板，必须包含name");
  const seen = /* @__PURE__ */ new Set();
  return matrix.slice(1).map((cells) => {
    if (cells.length !== keys.length) throw Error("导入列数不一致");
    const input = Object.fromEntries(keys.map((k, i) => [k, cells[i].trim()]));
    if (!input.name) throw Error("供应商名称不能为空");
    const old = (business.suppliers || []).find((s) => input.id ? s.id === input.id : input.code && s.code === input.code), id = old?.id || input.id || crypto.randomUUID();
    if (seen.has(id) || input.code && seen.has("code:" + input.code)) throw Error("导入供应商重复");
    seen.add(id);
    if (input.code) seen.add("code:" + input.code);
    if (input.status && !["启用", "停用"].includes(input.status)) throw Error("供应商状态无效");
    return { type: "upsert", collection: "suppliers", record: { ...old, ...input, id, status: input.status || old?.status || "启用" } };
  });
}

// src/shared/products.mjs
var productTypes = ["普通产品", "组合产品", "多属性产品"];
var productStatuses = ["在售", "开发中", "不可售", "停用"];
var developmentStatuses = ["打样中", "开发中", "待采购", "已完成", "已停止"];
var inventoryAttributes = ["普货", "带电", "液体", "粉末", "敏感货"];
var splitTags = (v) => [...new Set((Array.isArray(v) ? v : String(v || "").split(/[,，|;；]/)).map((s) => String(s).trim()).filter(Boolean))];
var localProductDate = (date = /* @__PURE__ */ new Date()) => [date.getFullYear(), String(date.getMonth() + 1).padStart(2, "0"), String(date.getDate()).padStart(2, "0")].join("-");
function productDate(p) {
  if (p.createdDate) return String(p.createdDate).slice(0, 10);
  const value2 = String(p.createdAt || p.created || "");
  if (!value2.includes("T")) return value2.slice(0, 10);
  const date = new Date(value2);
  return Number.isFinite(date.getTime()) ? localProductDate(date) : "";
}
function imageSource(v) {
  if (typeof v !== "string" || v.length > 7e5) return false;
  if (/^erp-image:[a-f0-9-]{36}$/.test(v)) return true;
  if (/^data:image\/(png|jpeg|webp|gif);base64,[A-Za-z0-9+/]+=*$/.test(v)) return true;
  try {
    return new URL(v).protocol === "https:";
  } catch {
    return false;
  }
}
var productImages = (p) => Array.isArray(p.images) ? p.images.filter(imageSource) : [p.imageUrl || p.image].filter(imageSource);
function validateProductExtras(p) {
  for (const k of ["leadTime", "cartonQuantity", "cartonWeight", "quote", "freight", "cost", "netWeight", "grossWeight"]) if (p[k] === "") p[k] = null;
  for (const k of ["leadTime", "cartonQuantity", "cartonWeight", "quote", "freight", "cost", "netWeight", "grossWeight"]) if (p[k] != null && p[k] !== "") {
    const n = Number(p[k]);
    if (!Number.isFinite(n) || n < 0 || n > Number.MAX_SAFE_INTEGER || ["leadTime", "cartonQuantity"].includes(k) && !Number.isInteger(n)) throw Error(`${k}必须为有效非负数，交期及箱数需为整数`);
    p[k] = n;
  }
  if (p.netWeight != null && p.netWeight !== "" && p.grossWeight != null && p.grossWeight !== "" && p.netWeight > p.grossWeight) throw Error("单品净重不能大于毛重");
  for (const k of ["productDimensions", "packageDimensions", "cartonDimensions"]) if (p[k] != null) for (const side of ["length", "width", "height"]) {
    const n = Number(p[k][side]);
    if (p[k][side] == null || p[k][side] === "" || !Number.isFinite(n) || n <= 0) throw Error("尺寸必须完整填写有效正数");
    p[k][side] = n;
  }
  if (p.createdDate && (!/^\d{4}-\d{2}-\d{2}$/.test(p.createdDate) || !Number.isFinite(Date.parse(p.createdDate)) || (/* @__PURE__ */ new Date(p.createdDate + "T00:00:00Z")).toISOString().slice(0, 10) !== p.createdDate)) throw Error("创建日期无效");
  if (p.tags != null) {
    p.tags = splitTags(p.tags);
    if (p.tags.length > 20 || p.tags.some((t) => t.length > 64)) throw Error("产品标签最多20个，每个最多64字符");
  }
  if (p.images != null && (!Array.isArray(p.images) || p.images.length > 100 || p.images.some((s) => !imageSource(s)) || p.images.reduce((s, v) => s + v.length, 0) > 28e5)) throw Error("产品图片需为HTTPS或JPG/PNG/GIF或历史WebP，最多100张；新图片需逐张上传");
  if (p.imageUrl && !imageSource(p.imageUrl)) throw Error("图片地址无效");
  if (p.sourcing1688Url) {
    let u;
    try {
      u = new URL(p.sourcing1688Url);
    } catch {
      throw Error("1688采购链接无效");
    }
    if (u.protocol !== "https:" || !(u.hostname === "1688.com" || u.hostname.endsWith(".1688.com"))) throw Error("请输入HTTPS的1688采购链接");
  }
  if (p.developmentStatus && !developmentStatuses.includes(p.developmentStatus)) throw Error("开发状态无效");
  return p;
}
function filterProducts(rows, f = {}) {
  const q = String(f.query || "").trim().toLowerCase();
  return rows.filter((p) => (!q || [p.name, p.sku, p.spu, p.barcode].some((v) => String(v || "").toLowerCase().includes(q))) && ["category", "attribute", "brandId", "status", "owner", "developmentStatus", "supplierId", "packagingType"].every((k) => !f[k] || p[k] === f[k]) && (!f.type || p.type === f.type) && (!f.from || productDate(p) >= f.from) && (!f.to || !!productDate(p) && productDate(p) <= f.to) && (!f.tag || splitTags(p.tags).includes(f.tag)));
}
function productRows(rows, mode = "sku") {
  if (mode !== "spu") return rows.map((p) => ({ ...p, groupIds: [p.id] }));
  const groups2 = /* @__PURE__ */ new Map();
  for (const p of rows) {
    const key = p.spu || p.sku, existing = groups2.get(key);
    if (existing) {
      existing.groupIds.push(p.id);
      existing.skus.push(p.sku);
    } else groups2.set(key, { ...p, spu: key, groupIds: [p.id], skus: [p.sku] });
  }
  return [...groups2.values()];
}
function buildVariants(base, attrs) {
  if (!base.name?.trim() || !base.sku?.trim()) throw Error("产品名称和SKU不能为空");
  if (!Array.isArray(attrs) || !attrs.length || attrs.length > 3) throw Error("请填写1至3个规格属性");
  const names = /* @__PURE__ */ new Set();
  let combos = [{}];
  for (const a of attrs) {
    const name = String(a.name || "").trim(), values = splitTags(a.values);
    if (!name || !values.length || names.has(name)) throw Error("规格属性名称和取值不能为空且不能重复");
    names.add(name);
    combos = combos.flatMap((c) => values.map((v) => ({ ...c, [name]: v })));
    if (combos.length > 50) throw Error("规格组合最多50个");
  }
  return combos.map((variantValues, i) => ({ ...base, id: globalThis.crypto.randomUUID(), sku: `${base.sku.trim()}-${String(i + 1).padStart(2, "0")}`, spu: base.spu?.trim() || base.sku.trim(), type: "多属性产品", variantValues, variantDescription: Object.entries(variantValues).map(([k, v]) => `${k}: ${v}`).join(" / ") }));
}
var importFields = { name: "产品名称", sku: "SKU", spu: "SPU", model: "型号", unit: "单位", category: "分类", brandId: "品牌ID", attribute: "库存属性", material: "材质", status: "产品状态", developmentStatus: "开发状态", tags: "产品标签", owner: "负责人", barcode: "产品条码", supplierId: "供应商ID", leadTime: "采购交期", cost: "采购成本", quote: "供应商报价", currency: "成本币种", packagingType: "包装类型", netWeight: "单品净重", grossWeight: "单品毛重", cartonQuantity: "单箱数量", cartonWeight: "外箱重量", freight: "默认头程费用", createdDate: "创建日期", imageUrl: "图片地址", note: "备注", productLength: "单品长度", productWidth: "单品宽度", productHeight: "单品高度", packageLength: "包装长度", packageWidth: "包装宽度", packageHeight: "包装高度", cartonLength: "外箱长度", cartonWidth: "外箱宽度", cartonHeight: "外箱高度" };
function parseProductImport(text, b) {
  const matrix = parseDelimited(text);
  if (matrix.length < 2 || matrix.length > 1001) throw Error("导入需有1至1000条记录");
  const aliases = new Map(Object.entries(importFields).flatMap(([k, v]) => [[k.toLowerCase(), k], [v.toLowerCase(), k]]));
  aliases.set("条码", "barcode");
  aliases.set("属性", "attribute");
  const headers = matrix[0].map((h) => aliases.get(h.trim().toLowerCase()));
  if (headers.some((h) => !h) || new Set(headers).size !== headers.length || !headers.includes("sku") || !headers.includes("name")) throw Error("请使用带SKU和产品名称的导入模板，列名不能重复");
  const seen = /* @__PURE__ */ new Set();
  return matrix.slice(1).map((cells, i) => {
    if (cells.length !== headers.length) throw Error(`第${i + 2}行列数不匹配`);
    const input = Object.fromEntries(headers.map((k, n) => [k, cells[n].trim()]));
    if (!input.sku || !input.name || seen.has(input.sku)) throw Error("SKU和产品名称不能为空，SKU不能重复");
    seen.add(input.sku);
    const old = (b.products || []).find((p) => p.sku === input.sku), record2 = { ...old || { type: "普通产品", status: "开发中", currency: "CNY" }, ...input, id: old?.id || globalThis.crypto.randomUUID() };
    for (const [prefix, field] of [["product", "productDimensions"], ["package", "packageDimensions"], ["carton", "cartonDimensions"]]) if (["Length", "Width", "Height"].some((k) => headers.includes(prefix + k))) {
      const d = { length: input[prefix + "Length"], width: input[prefix + "Width"], height: input[prefix + "Height"] };
      record2[field] = Object.values(d).some(Boolean) ? d : null;
      for (const k of ["Length", "Width", "Height"]) delete record2[prefix + k];
    }
    if (headers.includes("imageUrl")) record2.images = input.imageUrl ? [input.imageUrl] : [];
    validateProductExtras(record2);
    return { type: "upsert", collection: "products", record: record2 };
  });
}
var csvText = (rows) => "\uFEFF" + rows.map((row) => row.map((v) => `"${String(v ?? "").replaceAll('"', '""')}"`).join(",")).join("\r\n");
var importTemplate = () => csvText([Object.keys(importFields)]);

// src/shared/barcode.mjs
var import_jsbarcode = __toESM(require_JsBarcode(), 1);
function barcodeBits(text) {
  text = String(text || "");
  if (!/^[\x20-\x7e]{1,80}$/.test(text)) throw Error("条码需为1至80个英文、数字或ASCII符号；请设置产品条码");
  const data = {};
  (0, import_jsbarcode.default)(data, text, { format: "CODE128", displayValue: false });
  return data.encodings.map((e) => e.data).join("");
}
var escape = (text) => String(text ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
function barcodeSvg(text) {
  const bits = barcodeBits(text);
  let bars = "";
  for (let i = 0; i < bits.length; i++) if (bits[i] === "1") bars += `<rect x="${i + 10}" y="4" width="1" height="48"/>`;
  return `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${bits.length + 20} 72" role="img" aria-label="${escape(text)}"><rect width="100%" height="100%" fill="white"/><g fill="black">${bars}</g><text x="${(bits.length + 20) / 2}" y="67" text-anchor="middle" font-size="11" fill="black">${escape(text)}</text></svg>`;
}
function barcodeDocument(products, copies = 1) {
  copies = Number(copies);
  if (!Number.isInteger(copies) || copies < 1 || copies > 100 || products.length * copies > 1e3) throw Error("每个产品1至100份，总标签不超过1000");
  return `<!doctype html><html lang="zh-CN"><meta charset="utf-8"><title>产品条码打印</title><style>@page{margin:8mm}body{font-family:sans-serif;margin:0;color:#000}.labels{display:flex;flex-wrap:wrap;gap:3mm}.label{width:60mm;padding:3mm;border:1px solid #ddd;break-inside:avoid}.label svg{width:100%;height:22mm}.label p{margin:2mm 0;font-size:10pt;overflow-wrap:anywhere}.tools{padding:16px}@media print{.tools{display:none}}</style><div class="tools"><button onclick="window.print()">打印</button></div><div class="labels">${products.flatMap((p) => Array.from({ length: copies }, () => `<section class="label"><p>${escape(p.name)}</p>${barcodeSvg(p.barcode || p.sku)}<p>SKU: ${escape(p.sku)}</p></section>`)).join("")}</div></html>`;
}

// src/client/ProductTools.jsx
function download(text, name, type = "text/csv;charset=utf-8") {
  const url = URL.createObjectURL(new Blob([text], { type }));
  const a = document.createElement("a");
  a.href = url;
  a.download = name;
  a.click();
  setTimeout(() => URL.revokeObjectURL(url), 1e3);
}
function exportProducts(products) {
  const keys = Object.keys(importFields);
  download(csvText([keys, ...products.map((p) => keys.map((k) => {
    if (k === "tags") return splitTags(p.tags).join("|");
    if (k === "imageUrl") return productImages(p)[0] || "";
    const m = k.match(/^(product|package|carton)(Length|Width|Height)$/);
    return m ? p[m[1] + "Dimensions"]?.[m[2].toLowerCase()] ?? "" : p[k] ?? "";
  }))]), "产品档案.csv");
}
function Thumbnail({ product, large = false }) {
  const src = productImages(product)[0];
  return src ? /* @__PURE__ */ react_localized_default.createElement(StoredImage, { className: `derp-product-image ${large ? "large" : ""}`, src, alt: `${product.name || product.sku} 产品图片`, loading: "lazy" }) : /* @__PURE__ */ react_localized_default.createElement("span", { className: `derp-product-noimage ${large ? "large" : ""}` }, "暂无图片");
}
function ImportProducts({ business, mutate, onClose }) {
  const [text, setText] = (0, react_localized_exports.useState)(""), [preview, setPreview] = (0, react_localized_exports.useState)(null), [error, setError] = (0, react_localized_exports.useState)(""), [busy, setBusy] = (0, react_localized_exports.useState)(false);
  const check = () => {
    try {
      setPreview(parseProductImport(text, business));
      setError("");
    } catch (e) {
      setError(e.message);
      setPreview(null);
    }
  };
  return /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-product-overlay" }, /* @__PURE__ */ react_localized_default.createElement("section", { className: "derp-card derp-product-dialog", role: "dialog", "aria-modal": "true", "aria-label": "导入产品档案" }, /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-toolbar" }, /* @__PURE__ */ react_localized_default.createElement("h2", null, "导入产品档案"), /* @__PURE__ */ react_localized_default.createElement(Button, { disabled: busy, onClick: onClose }, "关闭"), /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => download(importTemplate(), "产品导入模板.csv") }, "下载导入模板")), /* @__PURE__ */ react_localized_default.createElement("p", { className: "derp-hint" }, "CSV / TSV，按本地SKU新增或更新，最多1000条。品牌和供应商填写已存在的ID。全部记录校验成功后一次保存。"), /* @__PURE__ */ react_localized_default.createElement("fieldset", { disabled: busy, className: "derp-action-scope" }, /* @__PURE__ */ react_localized_default.createElement(Field, { label: "选择产品文件" }, /* @__PURE__ */ react_localized_default.createElement("input", { type: "file", "aria-label": "选择产品文件", accept: ".csv,.tsv", onChange: async (e) => {
    const f = e.target.files?.[0];
    if (f) {
      if (f.size > 4e6) {
        setError("文件不能超过4MB");
        return;
      }
      setText(await f.text());
      setPreview(null);
    }
  } })), /* @__PURE__ */ react_localized_default.createElement(Field, { label: "产品导入内容" }, /* @__PURE__ */ react_localized_default.createElement("textarea", { "aria-label": "产品导入内容", rows: "8", value: text, onChange: (e) => {
    setText(e.target.value);
    setPreview(null);
  } })), error && /* @__PURE__ */ react_localized_default.createElement(ErrorBox, { error: { message: error }, onClose: () => setError("") }), /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-toolbar" }, /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: check }, "校验并预览"), /* @__PURE__ */ react_localized_default.createElement(Button, { primary: true, disabled: !preview, onClick: async () => {
    setBusy(true);
    try {
      if (await mutate({ type: "batch", operations: preview }, { throwOnError: true })) onClose();
      else setError("保存失败，原有数据和导入内容已保留");
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  } }, "确认导入产品"))), preview && /* @__PURE__ */ react_localized_default.createElement(react_localized_default.Fragment, null, /* @__PURE__ */ react_localized_default.createElement("p", null, preview.length, " 条产品待导入"), /* @__PURE__ */ react_localized_default.createElement(Table, { label: "产品导入预览", rows: preview.map((o) => o.record), columns: [{ key: "sku", label: "SKU" }, { key: "name", label: "产品名称" }, { key: "leadTime", label: "采购交期" }, { key: "cost", label: "采购成本" }] }))));
}
function PrintProducts({ products, onClose }) {
  const [copies, setCopies] = (0, react_localized_exports.useState)("1"), [error, setError] = (0, react_localized_exports.useState)("");
  let previews, previewError;
  try {
    previews = products.map((p) => ({ p, svg: barcodeSvg(p.barcode || p.sku) }));
  } catch (e) {
    previewError = e.message;
  }
  return /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-product-overlay" }, /* @__PURE__ */ react_localized_default.createElement("section", { className: "derp-card derp-product-dialog", role: "dialog", "aria-modal": "true", "aria-label": "产品条码预览" }, /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-toolbar" }, /* @__PURE__ */ react_localized_default.createElement("h2", null, "产品条码预览 · CODE128"), /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: onClose }, "关闭")), /* @__PURE__ */ react_localized_default.createElement(Input, { label: "每个产品标签份数", type: "number", min: "1", max: "100", step: "1", value: copies, onChange: setCopies }), (error || previewError) && /* @__PURE__ */ react_localized_default.createElement(ErrorBox, { error: { message: error || previewError } }), /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-barcode-labels" }, previews?.map(({ p, svg }) => /* @__PURE__ */ react_localized_default.createElement("div", { key: p.id }, /* @__PURE__ */ react_localized_default.createElement("p", { "data-erp-source": true }, p.name), /* @__PURE__ */ react_localized_default.createElement("div", { dangerouslySetInnerHTML: { __html: svg } })))), /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-toolbar" }, /* @__PURE__ */ react_localized_default.createElement(Button, { primary: true, disabled: !previews, onClick: () => {
    try {
      const html = barcodeDocument(products, copies), popup = window.open("about:blank", "_blank", "width=900,height=700");
      if (!popup) {
        setError("打印窗口被阻止，请下载打印文件后打开");
        return;
      }
      popup.document.open();
      popup.document.write(html);
      popup.document.close();
      popup.focus();
      popup.print();
    } catch (e) {
      setError(e.message);
    }
  } }, "打开打印窗口"), /* @__PURE__ */ react_localized_default.createElement(Button, { disabled: !previews, onClick: () => {
    try {
      download(barcodeDocument(products, copies), "产品条码打印.html", "text/html;charset=utf-8");
    } catch (e) {
      setError(e.message);
    }
  } }, "下载打印文件"))));
}
function SyncProductFields({ kind, products, business, cache, mutate, call, onClose }) {
  const [storeId, setStore] = (0, react_localized_exports.useState)(""), [error, setError] = (0, react_localized_exports.useState)(""), [busy, setBusy] = (0, react_localized_exports.useState)(false), stores = Object.values(cache.stores || {}).filter((s) => s.marketplace === "US");
  return /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-product-overlay" }, /* @__PURE__ */ react_localized_default.createElement("section", { className: "derp-card derp-product-dialog", role: "dialog", "aria-modal": "true", "aria-label": "同步产品字段" }, /* @__PURE__ */ react_localized_default.createElement("h2", null, kind === "images" ? "同步图片" : "同步产品规格"), /* @__PURE__ */ react_localized_default.createElement("p", null, "仅从已配对店铺的真实商品缓存补齐空值，已有本地图片、规格和净毛重、尺寸、成本均保留。"), /* @__PURE__ */ react_localized_default.createElement("fieldset", { disabled: busy, className: "derp-action-scope" }, /* @__PURE__ */ react_localized_default.createElement(Select, { label: "图片规格同步店铺", value: storeId, options: stores.map((s) => ({ value: s.id, label: s.name || s.id })), empty: "请选择已配对美国站店铺", onChange: setStore }), /* @__PURE__ */ react_localized_default.createElement("p", { className: "derp-hint" }, "规格包含型号、单位、材质及库存属性。页面或报表未提供字段时不会显示同步成功。"), error && /* @__PURE__ */ react_localized_default.createElement(ErrorBox, { error: { message: error }, onClose: () => setError("") }), /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-toolbar" }, /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: onClose }, "关闭"), /* @__PURE__ */ react_localized_default.createElement(Button, { disabled: !storeId, onClick: async () => {
    setBusy(true);
    try {
      await call("sync", { mode: "collect", resource: "products", storeId });
      setError("商品缓存已刷新，请确认补齐字段");
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  } }, "先只读刷新平台商品"), /* @__PURE__ */ react_localized_default.createElement(Button, { primary: true, disabled: !storeId, onClick: async () => {
    setBusy(true);
    try {
      if (await mutate({ type: "syncProductFields", kind, storeId, ids: products.map((p) => p.id) }, { throwOnError: true })) onClose();
      else setError("没有完成字段补齐，请查看页面错误");
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  } }, "从缓存补齐字段")))));
}

// src/client/MasterList.jsx
function MasterList({ collection, business, draft, setDraft, mutate, go }) {
  const supplier = collection === "suppliers", label = supplier ? "供应商" : "品牌", route = supplier ? "supplier" : "brand", all = business[collection] || [], [action, setAction] = (0, react_localized_exports.useState)(""), [error, setError] = (0, react_localized_exports.useState)(""), [importing, setImporting] = (0, react_localized_exports.useState)(false), [text, setText] = (0, react_localized_exports.useState)(""), [preview, setPreview] = (0, react_localized_exports.useState)(null), [busy, setBusy] = (0, react_localized_exports.useState)(false), set = (k, v) => setDraft({ ...draft, [k]: v, selected: [], page: 1 });
  const rows = all.filter((r) => (draft.archived ? !!r.archivedAt : !r.archivedAt) && (!draft.status || r.status === draft.status) && (!draft.settlement || r.settlement === draft.settlement) && (!draft.follow || r.follow === draft.follow) && (!draft.scale || r.scale === draft.scale) && (!draft.level || r.level === draft.level) && (!draft.from || localDate(r.createdAt || r.created) >= draft.from) && (!draft.to || localDate(r.createdAt || r.created) <= draft.to) && (!draft.query || [r.code, r.name, r.contact, r.phone, r.owner].some((v) => String(v || "").toLowerCase().includes(draft.query.toLowerCase())))), selected = rows.filter((r) => (draft.selected || []).includes(r.id));
  const execute = async () => {
    setBusy(true);
    setError("");
    try {
      if (await mutate({ type: "masterBulk", collection, ids: selected.map((r) => r.id), action }, { throwOnError: true })) {
        setAction("");
        setDraft({ ...draft, selected: [] });
      }
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };
  const options = (key) => [...new Set(all.map((r) => r[key]).filter(Boolean))];
  return /* @__PURE__ */ react_localized_default.createElement(react_localized_default.Fragment, null, /* @__PURE__ */ react_localized_default.createElement(Kpis, { items: [[`${label}总数`, all.filter((r) => !r.archivedAt).length], [`启用${label}`, all.filter((r) => !r.archivedAt && r.status === "启用").length], [`停用${label}`, all.filter((r) => !r.archivedAt && r.status === "停用").length], [supplier ? "关联采购单" : "关联产品", supplier ? (business.purchases || []).length : (business.products || []).filter((p) => p.brandId).length]] }), /* @__PURE__ */ react_localized_default.createElement(Card, { title: supplier ? "供应商管理" : "品牌列表", actions: /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-toolbar" }, supplier && /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => {
    setImporting(true);
    setError("");
  } }, "导入供应商"), /* @__PURE__ */ react_localized_default.createElement(Button, { primary: true, onClick: () => go(route + "-new") }, "新增", label), /* @__PURE__ */ react_localized_default.createElement(DownloadButton, { rows, name: label + "列表.csv" })) }, /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-master-filters" }, /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-filterbar" }, supplier && /* @__PURE__ */ react_localized_default.createElement(react_localized_default.Fragment, null, /* @__PURE__ */ react_localized_default.createElement(Select, { label: "结算方式", value: draft.settlement, options: options("settlement"), onChange: (v) => set("settlement", v) }), /* @__PURE__ */ react_localized_default.createElement(Select, { label: "跟进人", value: draft.follow, options: options("follow"), onChange: (v) => set("follow", v) })), /* @__PURE__ */ react_localized_default.createElement(Select, { label: label + "状态", value: draft.status, options: supplier ? ["启用", "停用"] : ["启用", "停用", "不可用"], onChange: (v) => set("status", v) }), /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => set("more", !draft.more) }, "更多筛选"), /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => setDraft({}) }, "重置"), /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => set("archived", !draft.archived) }, draft.archived ? "返回有效资料" : "已归档资料")), /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-filterbar" }, /* @__PURE__ */ react_localized_default.createElement(Input, { label: label + "创建开始日期", type: "date", value: draft.from, max: draft.to, onChange: (v) => set("from", v) }), /* @__PURE__ */ react_localized_default.createElement(Input, { label: label + "创建结束日期", type: "date", value: draft.to, min: draft.from, onChange: (v) => set("to", v) }), /* @__PURE__ */ react_localized_default.createElement(Input, { label: supplier ? "供应商代码 / 名称 / 联系人" : "品牌名称 / 所有者", value: draft.query, onChange: (v) => set("query", v) }), supplier && draft.more && /* @__PURE__ */ react_localized_default.createElement(react_localized_default.Fragment, null, /* @__PURE__ */ react_localized_default.createElement(Select, { label: "供应商规模", value: draft.scale, options: options("scale"), onChange: (v) => set("scale", v) }), /* @__PURE__ */ react_localized_default.createElement(Select, { label: "供应商级别", value: draft.level, options: options("level"), onChange: (v) => set("level", v) })))), /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-bulk" }, /* @__PURE__ */ react_localized_default.createElement("b", null, "已选择 ", selected.length, " ", supplier ? "家" : "个"), (draft.archived ? ["restore"] : ["启用", "停用", ...!supplier ? ["不可用"] : [], "delete"]).map((a) => /* @__PURE__ */ react_localized_default.createElement(Button, { key: a, disabled: !selected.length, danger: a === "delete", onClick: () => {
    setAction(a);
    setError("");
  } }, a === "delete" ? "删除" : a === "restore" ? "恢复" : a))), /* @__PURE__ */ react_localized_default.createElement(Table, { label: label + "列表", rows, selection: draft.selected || [], onSelection: (selected2) => setDraft({ ...draft, selected: selected2 }), page: draft.page || 1, onPage: (page) => setDraft({ ...draft, page }), columns: [
    ...supplier ? [{ key: "code", label: "供应商代码" }] : [],
    { key: "name", label: label + "名称", render: (r) => /* @__PURE__ */ react_localized_default.createElement(react_localized_default.Fragment, null, /* @__PURE__ */ react_localized_default.createElement(Button, { source: true, onClick: () => go(route + "-detail", r.id) }, r.name), supplier && /* @__PURE__ */ react_localized_default.createElement("small", { "data-erp-source": true }, r.contact || "—", " · ", r.phone || "—"), /* @__PURE__ */ react_localized_default.createElement(Badge, null, r.status)) },
    ...supplier ? [{ key: "warehouse", label: "供应商仓库" }, { key: "scale", label: "规模" }, { key: "level", label: "级别" }, { key: "follow", label: "跟进人" }, { key: "note", label: "备注" }, { key: "settlement", label: "结算方式" }] : [{ key: "owner", label: "品牌所有者" }, { key: "count", label: "产品数量", render: (r) => (business.products || []).filter((p) => p.brandId === r.id).length }],
    { key: "created", label: "创建时间", render: (r) => localDate(r.createdAt || r.created) },
    { key: "actions", label: "操作", render: (r) => /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-toolbar" }, /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => go(route + "-detail", r.id) }, "详情"), /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => go(supplier ? "supplier-edit" : "brand-detail", r.id) }, "编辑")) }
  ] }), /* @__PURE__ */ react_localized_default.createElement("p", { className: "derp-hint" }, "停用或归档保留历史关联；有关联的资料删除后归档，可恢复。", !supplier && "不可用品牌禁止新关联，已有产品仍保留原品牌。")), action && /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-product-overlay" }, /* @__PURE__ */ react_localized_default.createElement("section", { className: "derp-card derp-product-dialog", role: "dialog", "aria-modal": "true", "aria-label": label + "批量操作" }, /* @__PURE__ */ react_localized_default.createElement("h2", null, label, "批量操作"), /* @__PURE__ */ react_localized_default.createElement("p", null, "对已选择的 ", selected.length, " 家执行", action === "delete" ? "删除（有关联时归档）" : action === "restore" ? "恢复" : action, "。全部校验后保存。"), error && /* @__PURE__ */ react_localized_default.createElement(ErrorBox, { error: { message: error }, onClose: () => setError("") }), /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-toolbar" }, /* @__PURE__ */ react_localized_default.createElement(Button, { disabled: busy, onClick: () => setAction("") }, "取消"), /* @__PURE__ */ react_localized_default.createElement(Button, { primary: true, disabled: busy, onClick: execute }, "确认批量操作")))), importing && /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-product-overlay" }, /* @__PURE__ */ react_localized_default.createElement("section", { className: "derp-card derp-product-dialog", role: "dialog", "aria-modal": "true", "aria-label": "导入供应商" }, /* @__PURE__ */ react_localized_default.createElement("h2", null, "导入供应商"), /* @__PURE__ */ react_localized_default.createElement("p", null, "CSV / TSV，按 ID 或代码更新，最多1000条，全部校验后保存。"), /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => download(csvText([supplierFields]), "供应商导入模板.csv") }, "下载供应商模板"), /* @__PURE__ */ react_localized_default.createElement(Field, { label: "供应商导入文件" }, /* @__PURE__ */ react_localized_default.createElement("input", { type: "file", "aria-label": "供应商导入文件", accept: ".csv,.tsv", onChange: async (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (f.size > 4e6) {
      setError("文件不能超过4MB");
      return;
    }
    setText(await f.text());
    setPreview(null);
  } })), /* @__PURE__ */ react_localized_default.createElement(Field, { label: "供应商导入内容" }, /* @__PURE__ */ react_localized_default.createElement("textarea", { "aria-label": "供应商导入内容", value: text, onChange: (e) => {
    setText(e.target.value);
    setPreview(null);
  } })), error && /* @__PURE__ */ react_localized_default.createElement(ErrorBox, { error: { message: error }, onClose: () => setError("") }), /* @__PURE__ */ react_localized_default.createElement("p", null, preview ? `${preview.length} 条待保存` : ""), /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-toolbar" }, /* @__PURE__ */ react_localized_default.createElement(Button, { disabled: busy, onClick: () => setImporting(false) }, "关闭"), /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => {
    try {
      setPreview(parseSupplierImport(text, business));
      setError("");
    } catch (e) {
      setError(e.message);
      setPreview(null);
    }
  } }, "校验并预览"), /* @__PURE__ */ react_localized_default.createElement(Button, { primary: true, disabled: busy || !preview, onClick: async () => {
    setBusy(true);
    try {
      await mutate({ type: "batch", operations: preview }, { throwOnError: true });
      setImporting(false);
      setPreview(null);
      setText("");
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  } }, "确认导入供应商")))));
}

// src/client/ProductList.jsx
var bulkFields = { category: "分类", attribute: "库存属性", material: "材质", unit: "单位", brandId: "品牌", supplierId: "供应商", owner: "负责人", status: "产品状态", developmentStatus: "开发状态", cost: "采购成本", quote: "供应商报价", leadTime: "采购交期", cartonQuantity: "单箱数量" };
function ProductList({ business, cache, draft, setDraft, mutate, go, call }) {
  const moreMenu = (0, react_localized_exports.useRef)(null);
  (0, react_localized_exports.useEffect)(() => {
    const close = (event) => {
      if (moreMenu.current && !moreMenu.current.contains(event.target)) moreMenu.current.open = false;
    };
    document.addEventListener("pointerdown", close, true);
    return () => document.removeEventListener("pointerdown", close, true);
  }, []);
  const products = business.products || [], brands = business.brands || [], suppliers = business.suppliers || [], pairs = business.pairs || [], [tool, setTool] = (0, react_localized_exports.useState)(null), [action, setAction] = (0, react_localized_exports.useState)(null), [field, setField] = (0, react_localized_exports.useState)("category"), [input, setInput] = (0, react_localized_exports.useState)(""), [error, setError] = (0, react_localized_exports.useState)("");
  const set = (k, v) => setDraft({ ...draft, [k]: v, page: 1, selected: [] }), selected = new Set(draft.selected || []), filtered = filterProducts(products.filter((p) => draft.archived ? !!p.archivedAt : !p.archivedAt), draft), chosen = filtered.filter((p) => selected.has(p.id)), rows = productRows(filtered, draft.viewMode), selectedRows = rows.filter((r) => r.groupIds.every((id) => selected.has(id))).map((r) => r.id), lookup = (list, id) => list.find((v) => v.id === id)?.name || "—";
  const options = (k) => [...new Set(products.map((p) => p[k]).filter(Boolean))];
  const bulk = async (operation) => {
    setError("");
    try {
      if (await mutate({ type: "productBulk", ids: chosen.map((p) => p.id), ...operation }, { throwOnError: true })) {
        setAction(null);
        setDraft({ ...draft, selected: [] });
      }
    } catch (e) {
      setError(e.message);
    }
  };
  const selectAction = (key, e) => {
    if (e) e.currentTarget.closest("details").open = false;
    setInput("");
    setError("");
    if (key === "specs") {
      setTool("specs");
      return;
    }
    if (key === "edit" && chosen.length === 1) {
      go("product-detail", chosen[0].id);
      return;
    }
    setAction(key);
  };
  const bulkOptions = field === "brandId" ? brands.map((v) => ({ value: v.id, label: v.name })) : field === "supplierId" ? suppliers.map((v) => ({ value: v.id, label: v.name })) : field === "status" ? productStatuses : field === "developmentStatus" ? developmentStatuses : null;
  return /* @__PURE__ */ react_localized_default.createElement(react_localized_default.Fragment, null, /* @__PURE__ */ react_localized_default.createElement(Kpis, { items: [["产品总数", products.length, "本地产品档案"], ["在售产品", products.filter((p) => p.status === "在售").length], ["开发中", products.filter((p) => p.status === "开发中").length], ["不可售", products.filter((p) => p.status === "不可售").length], ["停用产品", products.filter((p) => p.status === "停用").length], ["已配对产品", new Set(pairs.map((p) => p.productId)).size]] }), /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-product-filter" }, /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-toolbar" }, /* @__PURE__ */ react_localized_default.createElement(Button, { primary: (draft.viewMode || "sku") === "sku", onClick: () => set("viewMode", "sku") }, "按 SKU"), /* @__PURE__ */ react_localized_default.createElement(Button, { primary: draft.viewMode === "spu", onClick: () => set("viewMode", "spu") }, "按 SPU"), /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-product-types" }, ["", ...productTypes].map((type) => /* @__PURE__ */ react_localized_default.createElement(Button, { key: type, primary: (draft.type || "") === type, onClick: () => set("type", type) }, type || "全部")))), /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-filterbar" }, /* @__PURE__ */ react_localized_default.createElement(Select, { label: "分类筛选", value: draft.category, empty: "全部分类", options: options("category"), onChange: (v) => set("category", v) }), /* @__PURE__ */ react_localized_default.createElement(Select, { label: "属性筛选", value: draft.attribute, empty: "全部属性", options: options("attribute"), onChange: (v) => set("attribute", v) }), /* @__PURE__ */ react_localized_default.createElement(Select, { label: "品牌筛选", value: draft.brandId, empty: "全部品牌", options: brands.map((v) => ({ value: v.id, label: v.name })), onChange: (v) => set("brandId", v) }), /* @__PURE__ */ react_localized_default.createElement(Select, { label: "产品状态筛选", value: draft.status, empty: "全部状态", options: productStatuses, onChange: (v) => set("status", v) }), /* @__PURE__ */ react_localized_default.createElement(Select, { label: "负责人筛选", value: draft.owner, empty: "全部负责人", options: options("owner"), onChange: (v) => set("owner", v) }), /* @__PURE__ */ react_localized_default.createElement(Input, { label: "搜索产品名称 / SKU / 条码", value: draft.query, placeholder: "搜索产品名称 / SKU / 条码", onChange: (v) => set("query", v) }), /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => setDraft({ ...draft, moreFilters: !draft.moreFilters }) }, "更多筛选"), /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => setDraft({}) }, "重置")), /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-filterbar" }, /* @__PURE__ */ react_localized_default.createElement(Input, { label: "创建开始日期", type: "date", value: draft.from, max: draft.to, onChange: (v) => set("from", v) }), /* @__PURE__ */ react_localized_default.createElement("span", null, "—"), /* @__PURE__ */ react_localized_default.createElement(Input, { label: "创建结束日期", type: "date", value: draft.to, min: draft.from, onChange: (v) => set("to", v) }), draft.moreFilters && /* @__PURE__ */ react_localized_default.createElement(react_localized_default.Fragment, null, /* @__PURE__ */ react_localized_default.createElement(Select, { label: "开发状态筛选", value: draft.developmentStatus, options: developmentStatuses, onChange: (v) => set("developmentStatus", v) }), /* @__PURE__ */ react_localized_default.createElement(Select, { label: "供应商筛选", value: draft.supplierId, options: suppliers.map((s) => ({ value: s.id, label: s.name })), onChange: (v) => set("supplierId", v) }), /* @__PURE__ */ react_localized_default.createElement(Select, { label: "产品标签筛选", value: draft.tag, options: [...new Set(products.flatMap((p) => splitTags(p.tags)))], onChange: (v) => set("tag", v) }), /* @__PURE__ */ react_localized_default.createElement(Select, { label: "包装类型筛选", value: draft.packagingType, options: options("packagingType"), onChange: (v) => set("packagingType", v) })))), /* @__PURE__ */ react_localized_default.createElement(Card, { title: "产品档案", actions: /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-toolbar" }, /* @__PURE__ */ react_localized_default.createElement(Button, { primary: true, onClick: () => go("product-new") }, "新增产品"), /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => go("product-variants") }, "新增多属性产品"), /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => exportProducts(filtered) }, "导出 CSV"), /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => setDraft({ ...draft, archived: !draft.archived, selected: [] }) }, draft.archived ? "返回有效产品" : "已归档产品")) }, /* @__PURE__ */ react_localized_default.createElement("p", { className: "derp-hint" }, "当前按 ", draft.viewMode === "spu" ? "SPU" : "SKU", " 查看"), /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-toolbar derp-product-tools" }, /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => setTool("import") }, "导入"), /* @__PURE__ */ react_localized_default.createElement(Button, { disabled: !chosen.length, onClick: () => setTool("images") }, "同步图片"), /* @__PURE__ */ react_localized_default.createElement(Button, { disabled: !chosen.length, onClick: () => setTool("print") }, "打印条码"), /* @__PURE__ */ react_localized_default.createElement("details", { ref: moreMenu, className: "derp-product-more" }, /* @__PURE__ */ react_localized_default.createElement("summary", null, "更多操作"), /* @__PURE__ */ react_localized_default.createElement("div", { role: "menu" }, [...draft.archived ? [["restore", "恢复产品"]] : [], ["edit", "编辑"], ["enable", "启用"], ["disable", "停用"], ["addTags", "添加产品标签"], ["removeTags", "删除产品标签"], ["archive", "删除"], ["removeImages", "删除图片"], ["specs", "同步产品规格"], ["link1688", "添加1688配对"]].map(([key, label]) => /* @__PURE__ */ react_localized_default.createElement(Button, { key, role: "menuitem", disabled: !chosen.length, danger: ["delete", "disable"].includes(key), onClick: (e) => selectAction(key, e) }, label))))), /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-bulk" }, /* @__PURE__ */ react_localized_default.createElement("b", null, "已选择 ", chosen.length, " 个产品"), /* @__PURE__ */ react_localized_default.createElement("span", null, "当前筛选 ", filtered.length, " 个；表头仅勾选当前筛选结果"), /* @__PURE__ */ react_localized_default.createElement("select", { "aria-label": "批量产品状态", value: draft.bulkStatus || "", onChange: (e) => setDraft({ ...draft, bulkStatus: e.target.value }) }, /* @__PURE__ */ react_localized_default.createElement("option", { value: "" }, "选择状态"), productStatuses.map((s) => /* @__PURE__ */ react_localized_default.createElement("option", { key: s }, s))), /* @__PURE__ */ react_localized_default.createElement(Button, { disabled: !chosen.length || !draft.bulkStatus, onClick: () => bulk({ action: "edit", patch: { status: draft.bulkStatus } }) }, "批量修改状态")), /* @__PURE__ */ react_localized_default.createElement(Table, { label: "产品列表", rows, selection: selectedRows, onSelection: (ids) => setDraft({ ...draft, selected: rows.filter((r) => ids.includes(r.id)).flatMap((r) => r.groupIds) }), page: draft.page || 1, onPage: (page) => setDraft({ ...draft, page }), emptyAction: /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => go("product-new") }, "创建第一个产品"), columns: [
    { key: "image", label: "图片", render: (p) => /* @__PURE__ */ react_localized_default.createElement(Thumbnail, { product: p }) },
    { key: "name", label: "品名 / SKU", render: (p) => /* @__PURE__ */ react_localized_default.createElement(Button, { source: true, onClick: () => go("product-detail", p.id) }, /* @__PURE__ */ react_localized_default.createElement("b", null, p.name), /* @__PURE__ */ react_localized_default.createElement("small", null, draft.viewMode === "spu" ? `${p.spu} · ${p.groupIds.length} 个SKU` : p.sku), p.skus && /* @__PURE__ */ react_localized_default.createElement("small", null, p.skus.join(" / "))) },
    { key: "model", label: "型号 / 单位", render: (p) => /* @__PURE__ */ react_localized_default.createElement(react_localized_default.Fragment, null, value(p.model), /* @__PURE__ */ react_localized_default.createElement("small", null, value(p.unit))) },
    { key: "attribute", label: "属性 / 材质", render: (p) => /* @__PURE__ */ react_localized_default.createElement(react_localized_default.Fragment, null, value(p.attribute), /* @__PURE__ */ react_localized_default.createElement("small", null, value(p.material))) },
    { key: "category", label: "分类 / 品牌", render: (p) => /* @__PURE__ */ react_localized_default.createElement(react_localized_default.Fragment, null, value(p.category), /* @__PURE__ */ react_localized_default.createElement("small", null, lookup(brands, p.brandId))) },
    { key: "supplierId", label: "供应商", render: (p) => lookup(suppliers, p.supplierId) },
    { key: "cost", label: "采购成本", render: (p) => money(p.cost, p.currency) },
    { key: "quote", label: "供应商报价", render: (p) => money(p.quote, p.currency) },
    { key: "leadTime", label: "采购交期", render: (p) => p.leadTime == null || p.leadTime === "" ? "—" : `${p.leadTime} 天` },
    { key: "cartonQuantity", label: "单箱数量" },
    { key: "status", label: "产品状态", render: (p) => /* @__PURE__ */ react_localized_default.createElement(Badge, null, p.status) },
    { key: "owner", label: "负责人 / 时间", render: (p) => /* @__PURE__ */ react_localized_default.createElement(react_localized_default.Fragment, null, value(p.owner), /* @__PURE__ */ react_localized_default.createElement("small", null, productDate(p) || "—")) },
    { key: "tags", label: "产品标签", render: (p) => splitTags(p.tags).join(" / ") || "—" },
    { key: "action", label: "操作", render: (p) => /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => go("product-detail", p.id) }, "详情 / 编辑") }
  ] })), tool === "import" && /* @__PURE__ */ react_localized_default.createElement(ImportProducts, { business, mutate, onClose: () => setTool(null) }), tool === "print" && /* @__PURE__ */ react_localized_default.createElement(PrintProducts, { products: chosen, onClose: () => setTool(null) }), ["images", "specs"].includes(tool) && /* @__PURE__ */ react_localized_default.createElement(SyncProductFields, { kind: tool, products: chosen, ...{ business, cache, mutate, call }, onClose: () => setTool(null) }), action && /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-product-overlay" }, /* @__PURE__ */ react_localized_default.createElement("section", { className: "derp-card derp-product-dialog", role: "dialog", "aria-modal": "true", "aria-label": "批量产品操作" }, /* @__PURE__ */ react_localized_default.createElement("h2", null, action === "edit" ? "批量编辑产品" : action === "archive" ? "确认归档删除产品" : action === "removeImages" ? "确认删除图片" : action === "link1688" ? "添加1688配对" : "批量产品操作"), /* @__PURE__ */ react_localized_default.createElement("p", null, "将对已选择的 ", chosen.length, " 个产品操作。", action === "archive" && "产品将归档隐藏，历史记录保留，可在已归档中恢复。"), action === "edit" && /* @__PURE__ */ react_localized_default.createElement(react_localized_default.Fragment, null, /* @__PURE__ */ react_localized_default.createElement(Select, { label: "批量编辑字段", value: field, empty: "请选择", options: Object.entries(bulkFields).map(([value2, label]) => ({ value: value2, label })), onChange: (v) => {
    setField(v);
    setInput("");
  } }), bulkOptions ? /* @__PURE__ */ react_localized_default.createElement(Select, { label: "批量编辑值", value: input, empty: "未设置", options: bulkOptions, onChange: setInput }) : /* @__PURE__ */ react_localized_default.createElement(Input, { label: "批量编辑值", type: ["cost", "quote", "leadTime", "cartonQuantity"].includes(field) ? "number" : "text", min: "0", value: input, onChange: setInput })), ["addTags", "removeTags"].includes(action) && /* @__PURE__ */ react_localized_default.createElement(Input, { label: "批量标签", value: input, placeholder: "多个标签用逗号分隔", onChange: setInput }), " ", action === "link1688" && /* @__PURE__ */ react_localized_default.createElement(react_localized_default.Fragment, null, /* @__PURE__ */ react_localized_default.createElement(Input, { label: "1688采购链接", value: input, onChange: setInput }), /* @__PURE__ */ react_localized_default.createElement("p", { className: "derp-hint" }, "保存采购链接，不连接或修改1688平台。")), error && /* @__PURE__ */ react_localized_default.createElement(ErrorBox, { error: { message: error }, onClose: () => setError("") }), /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-toolbar" }, /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => setAction(null) }, "取消"), /* @__PURE__ */ react_localized_default.createElement(Button, { primary: true, onClick: () => {
    const operation = { action };
    if (action === "edit") operation.patch = { [field]: ["cost", "quote", "leadTime", "cartonQuantity"].includes(field) ? input === "" ? null : Number(input) : input };
    if (action === "addTags" || action === "removeTags") operation.tags = splitTags(input);
    if (action === "link1688") operation.url = input;
    bulk(operation);
  } }, "确认批量操作")))));
}

// src/shared/images.mjs
var IMAGE_LIMIT = 5e6;
function validateImageUpload(data) {
  if (typeof data !== "string" || data.length > Math.ceil(IMAGE_LIMIT / 3) * 4 + 100) throw Error("每张图片不能超过5MB");
  const match = data.match(/^data:image\/(png|jpeg|gif);base64,([A-Za-z0-9+/]+={0,2})$/);
  if (!match) throw Error("图片格式仅支持JPG、PNG、GIF");
  let bytes;
  try {
    bytes = Uint8Array.from(atob(match[2]), (v) => v.charCodeAt(0));
  } catch {
    throw Error("图片内容无效");
  }
  if (bytes.length > IMAGE_LIMIT) throw Error("每张图片不能超过5MB");
  const view = new DataView(bytes.buffer), kind = match[1];
  let width, height;
  if (kind === "png" && bytes.length >= 33 && [137, 80, 78, 71, 13, 10, 26, 10].every((v, i) => bytes[i] === v) && String.fromCharCode(...bytes.slice(12, 16)) === "IHDR") {
    width = view.getUint32(16);
    height = view.getUint32(20);
  } else if (kind === "gif" && bytes.length >= 14 && ["GIF87a", "GIF89a"].includes(String.fromCharCode(...bytes.slice(0, 6)))) {
    width = view.getUint16(6, true);
    height = view.getUint16(8, true);
  } else if (kind === "jpeg" && bytes[0] === 255 && bytes[1] === 216) {
    for (let pos = 2; pos + 8 < bytes.length; ) {
      if (bytes[pos] !== 255) break;
      const marker = bytes[pos + 1];
      if (marker === 217 || marker === 218) break;
      const size = view.getUint16(pos + 2);
      if (size < 2 || pos + size + 2 > bytes.length) break;
      if ([192, 193, 194, 195, 197, 198, 199, 201, 202, 203, 205, 206, 207].includes(marker)) {
        height = view.getUint16(pos + 5);
        width = view.getUint16(pos + 7);
        break;
      }
      pos += size + 2;
    }
  }
  if (!width || !height) throw Error("图片格式与实际内容不符或图片已损坏");
  if (width > 1e4 || height > 1e4) throw Error("图片长宽不能超过10000×10000像素");
  return { width, height, size: bytes.length, type: "image/" + kind };
}

// src/client/ProductDetail.jsx
function ProductDetail({ record: record2, business, draft, setDraft, go }) {
  const [print, setPrint] = (0, react_localized_exports.useState)(false), tab = draft.detailTab || "base", brand = (business.brands || []).find((b) => b.id === record2.brandId), supplier = (business.suppliers || []).find((s) => s.id === record2.supplierId);
  const fields = ["name", "sku", "unit", "category", "brandId", "owner", "barcode", "supplierId", "cost", "grossWeight", "packageDimensions", "cartonQuantity"], complete = Math.round(fields.filter((k) => record2[k] != null && record2[k] !== "").length / fields.length * 100), dimensions = (d) => d ? `${value(d.length)} × ${value(d.width)} × ${value(d.height)} cm` : "—";
  let barcode = "";
  try {
    if (record2.barcode || record2.sku) barcode = barcodeSvg(record2.barcode || record2.sku);
  } catch {
  }
  const base = [["品名", record2.name], ["SKU", record2.sku], ["SPU", record2.spu], ["型号", record2.model], ["单位", record2.unit], ["分类", record2.category], ["品牌", brand?.name], ["产品标签", Array.isArray(record2.tags) ? record2.tags.join(" / ") : record2.tags], ["产品状态", record2.status], ["开发状态", record2.developmentStatus], ["库存属性", record2.attribute], ["材质", record2.material], ["包装类型", record2.packagingType], ["负责人", record2.owner], ["创建时间", productDate(record2)], ["更新时间", record2.updated]];
  const purchase = [["供应商", supplier?.name], ["采购成本", money(record2.cost, record2.currency)], ["供应商报价", money(record2.quote, record2.currency)], ["采购交期", record2.leadTime == null ? "—" : `${record2.leadTime} 天`], ["1688采购链接", record2.sourcing1688Url]];
  const packing = [["单品净重", record2.netWeight == null ? "—" : `${record2.netWeight} kg`], ["单品毛重", record2.grossWeight == null ? "—" : `${record2.grossWeight} kg`], ["单品尺寸", dimensions(record2.productDimensions)], ["包装尺寸", dimensions(record2.packageDimensions)], ["单箱数量", record2.cartonQuantity], ["外箱尺寸", dimensions(record2.cartonDimensions)], ["外箱重量", record2.cartonWeight == null ? "—" : `${record2.cartonWeight} kg`], ["默认头程费用", money(record2.freight, record2.currency)]];
  return /* @__PURE__ */ react_localized_default.createElement(react_localized_default.Fragment, null, /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-toolbar derp-product-editor-actions" }, /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => go("products") }, "返回产品列表"), /* @__PURE__ */ react_localized_default.createElement(Button, { primary: true, onClick: () => setDraft({ ...draft, editing: true }) }, "编辑产品")), /* @__PURE__ */ react_localized_default.createElement(Card, { title: "产品概览" }, /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-product-hero" }, /* @__PURE__ */ react_localized_default.createElement(Thumbnail, { product: record2, large: true }), /* @__PURE__ */ react_localized_default.createElement("div", null, /* @__PURE__ */ react_localized_default.createElement("h2", { "data-erp-source": true }, record2.name), /* @__PURE__ */ react_localized_default.createElement("p", { "data-erp-source": true }, "SKU: ", record2.sku, "　SPU: ", record2.spu || "—"), /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-toolbar" }, /* @__PURE__ */ react_localized_default.createElement(Badge, null, record2.status), /* @__PURE__ */ react_localized_default.createElement(Badge, null, record2.type || "普通产品"), /* @__PURE__ */ react_localized_default.createElement("span", { "data-erp-source": true }, brand?.name || "未设置品牌", " · ", record2.category || "未分类", " · 产品负责人：", record2.owner || "—"))), /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-completeness" }, /* @__PURE__ */ react_localized_default.createElement("span", null, "资料完整度"), /* @__PURE__ */ react_localized_default.createElement("strong", null, complete, "%"), /* @__PURE__ */ react_localized_default.createElement("progress", { value: complete, max: "100" })))), /* @__PURE__ */ react_localized_default.createElement(Tabs, { active: tab, items: [["base", "基础信息"], ["purchase", "采购与供应商"], ["packing", "包装与物流"], ["pairs", "平台配对"], ["history", "操作记录"]], onChange: (detailTab) => setDraft({ ...draft, detailTab }) }), tab === "base" ? /* @__PURE__ */ react_localized_default.createElement(react_localized_default.Fragment, null, /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-detail-grid" }, /* @__PURE__ */ react_localized_default.createElement(Card, { title: "产品基本资料" }, /* @__PURE__ */ react_localized_default.createElement(Details, { rows: base })), /* @__PURE__ */ react_localized_default.createElement(Card, { title: "图片与产品条码" }, /* @__PURE__ */ react_localized_default.createElement(Thumbnail, { product: record2, large: true }), barcode ? /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-detail-barcode", dangerouslySetInnerHTML: { __html: barcode } }) : /* @__PURE__ */ react_localized_default.createElement("p", null, "暂无有效条码"), /* @__PURE__ */ react_localized_default.createElement("p", null, "产品图片 ", productImages(record2).length, " 张"), /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => setPrint(true) }, "打印条码"))), /* @__PURE__ */ react_localized_default.createElement(Card, { title: "关键采购与包装信息" }, /* @__PURE__ */ react_localized_default.createElement(Details, { rows: [...purchase.slice(0, 4), ...packing.filter(([k]) => ["单箱数量", "包装尺寸", "单品毛重", "默认头程费用"].includes(k))] }))) : tab === "purchase" ? /* @__PURE__ */ react_localized_default.createElement(Card, { title: "采购与供应商" }, /* @__PURE__ */ react_localized_default.createElement(Details, { rows: purchase }), supplier && /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => go({ module: "procurement", route: "supplier-detail", entity: supplier.id }) }, "供应商详情")) : tab === "packing" ? /* @__PURE__ */ react_localized_default.createElement(Card, { title: "包装与物流" }, /* @__PURE__ */ react_localized_default.createElement(Details, { rows: packing })) : tab === "pairs" ? /* @__PURE__ */ react_localized_default.createElement(Card, { title: "平台配对" }, /* @__PURE__ */ react_localized_default.createElement(Table, { label: "已配对平台商品", rows: (business.pairs || []).filter((p) => p.productId === record2.id || p.sku === record2.sku), columns: [{ key: "storeId", label: "店铺" }, { key: "platformId", label: "平台商品标识" }, { key: "action", label: "操作", render: (p) => /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => go("pair-detail", p.id) }, "查看配对") }] }), /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => go("pair-new") }, "关联平台商品")) : /* @__PURE__ */ react_localized_default.createElement(Card, { title: "产品操作记录" }, /* @__PURE__ */ react_localized_default.createElement(Table, { label: "产品操作记录", rows: record2.events || [], columns: [{ key: "time", label: "时间" }, { key: "action", label: "操作" }, { key: "operator", label: "操作人" }] })), print && /* @__PURE__ */ react_localized_default.createElement(PrintProducts, { products: [record2], onClose: () => setPrint(false) }));
}

// src/client/ProductEditor.jsx
function ProductEditor({ route, entity, business, cache, draft, setDraft, mutate, go }) {
  const call = (0, react_localized_exports.useContext)(MediaContext), [uploading, setUploading] = (0, react_localized_exports.useState)(false), products = business.products || [], brands = business.brands || [], suppliers = business.suppliers || [], pairs = business.pairs || [], record2 = products.find((p) => p.id === entity), [error, setError] = (0, react_localized_exports.useState)(""), [print, setPrint] = (0, react_localized_exports.useState)(false);
  if (route === "product-detail" && !record2) return /* @__PURE__ */ react_localized_default.createElement(Empty, { action: /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => record2 ? setDraft({ ...draft, editing: false }) : go("products") }, record2 ? "返回产品详情" : "返回产品列表") }, "未找到该产品");
  if (route === "product-detail" && record2 && !draft.editing) return /* @__PURE__ */ react_localized_default.createElement(ProductDetail, { ...{ record: record2, business, draft, setDraft, go } });
  const form = draft.form || record2 || { name: "", sku: "", spu: "", owner: "", status: "开发中", developmentStatus: "打样中", type: route === "product-variants" ? "多属性产品" : "普通产品", unit: "pcs", currency: "CNY", attribute: "普货", packagingType: "单品包装", createdDate: localProductDate(), netWeight: null, grossWeight: null, images: [], productDimensions: null, packageDimensions: null, cartonDimensions: null };
  const update = (k, v) => setDraft((d) => ({ ...d, form: { ...d.form || form, [k]: v } })), measure = (k, side, v) => update(k, { ...form[k], [side]: number(v) }), attrs = draft.attributes || [{ name: "", values: "" }], variants = draft.variants || [], multiple = !record2 && (route === "product-variants" || form.type === "多属性产品");
  const text = (key, label, required = false, extra = {}) => /* @__PURE__ */ react_localized_default.createElement(Input, { key, label, required, value: form[key], onChange: (v) => update(key, v), ...extra });
  const numeric = (key, label, step = "any") => /* @__PURE__ */ react_localized_default.createElement(Input, { key, label, type: "number", min: "0", step, value: form[key], onChange: (v) => update(key, number(v)) });
  const dims = (key, label) => /* @__PURE__ */ react_localized_default.createElement("fieldset", { className: "derp-dimensions", key }, /* @__PURE__ */ react_localized_default.createElement("legend", null, label, " (cm)"), [["length", "长"], ["width", "宽"], ["height", "高"]].map(([side, name]) => /* @__PURE__ */ react_localized_default.createElement(Input, { key: side, label: `${label}${name} (cm)`, type: "number", min: "0", step: "0.1", value: form[key]?.[side], onChange: (v) => measure(key, side, v) })));
  const clean = () => {
    const saved = { ...form, name: form.name?.trim(), sku: form.sku?.trim(), id: record2?.id || uid("P"), tags: splitTags(form.tags), images: productImages(form) };
    for (const key of ["productDimensions", "packageDimensions", "cartonDimensions"]) saved[key] = Object.values(form[key] || {}).some((v) => v != null && v !== "") ? form[key] : null;
    return validateProductExtras(saved);
  };
  const save = async (event) => {
    event.preventDefault();
    setError("");
    try {
      const saved = clean();
      if (multiple) {
        if (!variants.length) throw Error("请先生成并检查规格组合");
        const records = variants.map((v) => ({ ...saved, id: v.id, sku: v.sku, spu: saved.spu || saved.sku, type: "多属性产品", variantValues: v.variantValues, variantDescription: v.variantDescription }));
        if (new Set(records.map((p) => p.sku)).size !== records.length) throw Error("规格SKU不能重复");
        if (!await mutate({ type: "batch", operations: records.map((record3) => ({ type: "upsert", collection: "products", record: record3 })) })) return;
        setDraft({});
        go("product-detail", records[0].id);
      } else {
        if (!await mutate({ type: "upsert", collection: "products", record: saved })) return;
        setDraft({});
        go("product-detail", saved.id);
      }
    } catch (e) {
      setError(e.message);
    }
  };
  return /* @__PURE__ */ react_localized_default.createElement(react_localized_default.Fragment, null, /* @__PURE__ */ react_localized_default.createElement("form", { onSubmit: save, className: "derp-product-editor" }, /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-toolbar derp-product-editor-actions" }, /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => go("products") }, "返回产品列表"), record2 && /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => setPrint(true) }, "打印条码"), /* @__PURE__ */ react_localized_default.createElement(Button, { primary: true, disabled: uploading, type: "submit" }, uploading ? "图片上传中…" : "保存产品"), /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => {
    setDraft({});
    setError("");
  } }, "撤销未保存修改")), error && /* @__PURE__ */ react_localized_default.createElement(ErrorBox, { error: { message: error }, onClose: () => setError("") }), /* @__PURE__ */ react_localized_default.createElement(Card, { title: "基础信息" }, /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-form derp-product-form" }, text("name", "产品名称", true), text("sku", "SKU", true), text("model", "型号"), /* @__PURE__ */ react_localized_default.createElement(Select, { label: "单位", value: form.unit, empty: "请选择", options: [...new Set(["pcs", "个", "件", "套", "箱", "kg", form.unit].filter(Boolean))], onChange: (v) => update("unit", v) }), text("category", "分类"), /* @__PURE__ */ react_localized_default.createElement(Select, { label: "品牌", value: form.brandId, empty: "未设置", options: brands.filter((v) => v.id === form.brandId || !v.archivedAt && v.status === "启用").map((v) => ({ value: v.id, label: v.name })), onChange: (v) => update("brandId", v) }), /* @__PURE__ */ react_localized_default.createElement(Select, { label: "库存属性", value: form.attribute, empty: "请选择", options: [...new Set([...inventoryAttributes, form.attribute].filter(Boolean))], onChange: (v) => update("attribute", v) }), text("material", "材质"), /* @__PURE__ */ react_localized_default.createElement(Select, { label: "状态", value: form.status, empty: "请选择", options: productStatuses, onChange: (v) => update("status", v) }), /* @__PURE__ */ react_localized_default.createElement(Select, { label: "开发状态", value: form.developmentStatus, options: developmentStatuses, empty: "未设置", onChange: (v) => update("developmentStatus", v) }), /* @__PURE__ */ react_localized_default.createElement(Input, { label: "产品标签", value: splitTags(form.tags).join(", "), placeholder: "多个标签用逗号分隔", onChange: (v) => update("tags", v) }), text("owner", "负责人"), text("barcode", "产品条码"), text("spu", "SPU"), /* @__PURE__ */ react_localized_default.createElement(Select, { label: "产品类型", value: form.type || "普通产品", options: productTypes, empty: "请选择", onChange: (v) => {
    update("type", v);
    setDraft((d) => ({ ...d, variants: [] }));
  } }), /* @__PURE__ */ react_localized_default.createElement(Field, { label: "产品图片", wide: true }, /* @__PURE__ */ react_localized_default.createElement("p", { className: "derp-hint" }, "主图在产品列表展示。支持JPG、PNG、GIF，每张不超过5MB，最多100张，长宽各不超过10000像素。"), /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-product-gallery" }, productImages(form).map((src, i) => /* @__PURE__ */ react_localized_default.createElement("div", { key: `${i}:${src.slice(0, 40)}` }, /* @__PURE__ */ react_localized_default.createElement(StoredImage, { src, alt: `产品图片 ${i + 1}` }), /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => {
    const images = productImages(form);
    images.splice(i, 1);
    update("images", images);
  } }, "删除第", i + 1, "张图片"), i > 0 && /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => {
    const images = productImages(form);
    [images[0], images[i]] = [images[i], images[0]];
    update("images", images);
  } }, "设为主图"))), !productImages(form).length && /* @__PURE__ */ react_localized_default.createElement(Thumbnail, { product: form, large: true })), /* @__PURE__ */ react_localized_default.createElement("input", { "aria-label": "上传产品图片", type: "file", multiple: true, disabled: uploading, accept: "image/png,image/jpeg,image/gif", onChange: async (e) => {
    const files = Array.from(e.target.files || []);
    setUploading(true);
    try {
      if (productImages(form).length + files.length > 100) throw Error("最多100张图片");
      if (!call) throw Error("图片上传服务尚未加载");
      for (const file of files) {
        if (file.size > 5e6) throw Error("每张图片不能超过5MB");
        const data = await new Promise((resolve, reject) => {
          const reader = new FileReader();
          reader.onload = () => resolve(reader.result);
          reader.onerror = () => reject(Error("图片读取失败"));
          reader.readAsDataURL(file);
        });
        validateImageUpload(data);
        await new Promise((resolve, reject) => {
          const image = new Image();
          image.onload = () => resolve();
          image.onerror = () => reject(Error("图片损坏，无法解码"));
          image.src = data;
        });
        const uploaded = await call("media", { action: "upload", data });
        setDraft((d) => {
          const f = d.form || form;
          return { ...d, form: { ...f, images: [...productImages(f), uploaded.ref] } };
        });
      }
      setError("");
    } catch (e2) {
      setError(e2.message);
    } finally {
      setUploading(false);
      e.target.value = "";
    }
  } })))), /* @__PURE__ */ react_localized_default.createElement(Card, { title: "采购与供应商" }, /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-form derp-product-form" }, /* @__PURE__ */ react_localized_default.createElement(Select, { label: "供应商", value: form.supplierId, empty: "未设置", options: suppliers.filter((v) => v.id === form.supplierId || !v.archivedAt && v.status !== "停用").map((v) => ({ value: v.id, label: v.name })), onChange: (v) => update("supplierId", v) }), numeric("leadTime", "采购交期 (天)", "1"), numeric("cost", "采购成本", "0.01"), numeric("quote", "供应商报价", "0.01"), /* @__PURE__ */ react_localized_default.createElement(Select, { label: "成本币种", value: form.currency, options: ["CNY", "USD"], empty: "请选择", onChange: (v) => update("currency", v) }), text("sourcing1688Url", "1688采购链接"))), /* @__PURE__ */ react_localized_default.createElement(Card, { title: "包装与物流" }, /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-form derp-product-form" }, /* @__PURE__ */ react_localized_default.createElement(Select, { label: "包装类型", value: form.packagingType, options: ["单品包装", "套装包装", "无包装"], empty: "未设置", onChange: (v) => update("packagingType", v) }), numeric("netWeight", "单品净重 (kg)", "0.001"), numeric("grossWeight", "单品毛重 (kg)", "0.001"), numeric("cartonQuantity", "单箱数量", "1"), dims("productDimensions", "单品尺寸"), dims("packageDimensions", "包装尺寸"), dims("cartonDimensions", "外箱尺寸"), numeric("cartonWeight", "外箱重量 (kg)", "0.001"), numeric("freight", "默认头程费用", "0.01"), text("createdDate", "创建日期", false, { type: "date" }), /* @__PURE__ */ react_localized_default.createElement(Field, { label: "备注", wide: true }, /* @__PURE__ */ react_localized_default.createElement("textarea", { "aria-label": "产品备注", value: form.note || "", onChange: (e) => update("note", e.target.value) })))), multiple && /* @__PURE__ */ react_localized_default.createElement(Card, { title: "规格属性" }, /* @__PURE__ */ react_localized_default.createElement("p", { className: "derp-hint" }, "填写属性名与逗号分隔的取值，生成全部组合；保存时一次提交所有SKU。"), attrs.map((a, i) => /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-filterbar", key: i }, /* @__PURE__ */ react_localized_default.createElement(Input, { label: `规格属性名 ${i + 1}`, value: a.name, onChange: (v) => setDraft((d) => ({ ...d, attributes: attrs.map((x, n) => n === i ? { ...x, name: v } : x), variants: [] })) }), /* @__PURE__ */ react_localized_default.createElement(Input, { label: `规格属性值 ${i + 1}`, value: a.values, placeholder: "例如红色,蓝色", onChange: (v) => setDraft((d) => ({ ...d, attributes: attrs.map((x, n) => n === i ? { ...x, values: v } : x), variants: [] })) }), /* @__PURE__ */ react_localized_default.createElement(Button, { disabled: attrs.length <= 1, onClick: () => setDraft((d) => ({ ...d, attributes: attrs.filter((_, n) => n !== i), variants: [] })) }, "移除属性"))), /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-toolbar" }, /* @__PURE__ */ react_localized_default.createElement(Button, { disabled: attrs.length >= 3, onClick: () => setDraft((d) => ({ ...d, attributes: [...attrs, { name: "", values: "" }], variants: [] })) }, "添加规格属性"), /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => {
    try {
      setDraft((d) => ({ ...d, variants: buildVariants(clean(), attrs) }));
      setError("");
    } catch (e) {
      setError(e.message);
    }
  } }, "生成规格组合")), /* @__PURE__ */ react_localized_default.createElement(Table, { label: "规格组合", rows: variants, columns: [{ key: "sku", label: "SKU", render: (v) => /* @__PURE__ */ react_localized_default.createElement(Input, { label: `规格SKU ${v.id}`, value: v.sku, onChange: (sku) => setDraft((d) => ({ ...d, variants: variants.map((p) => p.id === v.id ? { ...p, sku } : p) })) }) }, { key: "variantDescription", label: "属性组合" }] })), record2?.type === "多属性产品" && /* @__PURE__ */ react_localized_default.createElement(Card, { title: "规格信息" }, /* @__PURE__ */ react_localized_default.createElement(Input, { label: "规格属性", value: form.variantDescription, onChange: (v) => update("variantDescription", v) })), /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-toolbar" }, /* @__PURE__ */ react_localized_default.createElement(Button, { primary: true, type: "submit" }, "保存产品"))), record2 && /* @__PURE__ */ react_localized_default.createElement(Card, { title: "关联业务" }, /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-toolbar" }, /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => go({ module: "inventory", route: "sku-detail", scope: "local", entity: record2.sku }) }, "本地 SKU 库存"), /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => go({ module: "inventory", route: "sku-detail", scope: "overseas", entity: record2.sku }) }, "海外 SKU 库存"), /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => go("pair-new") }, "关联平台商品"), record2.supplierId && /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => go({ module: "procurement", route: "supplier-detail", entity: record2.supplierId }) }, "供应商详情")), /* @__PURE__ */ react_localized_default.createElement(Table, { label: "已配对平台商品", rows: pairs.filter((p) => p.productId === record2.id || p.sku === record2.sku), columns: [{ key: "storeId", label: "店铺" }, { key: "platformId", label: "平台商品标识" }, { key: "action", label: "操作", render: (p) => /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => go("pair-detail", p.id) }, "查看配对") }] })), print && record2 && /* @__PURE__ */ react_localized_default.createElement(PrintProducts, { products: [record2], onClose: () => setPrint(false) }));
}

// src/client/Products.jsx
function ProductsPage({ route, entity, business, cache, mutate, go, draft, setDraft, call }) {
  const products = business.products || [], brands = business.brands || [], pairs = business.pairs || [], suppliers = business.suppliers || [], set = (k, v) => setDraft({ ...draft, [k]: v });
  const record2 = products.find((p) => p.id === entity), brand = brands.find((p) => p.id === entity), pair = pairs.find((p) => p.id === entity), sources = platformRows(cache, "products");
  const lookup = (rows, id) => rows.find((r) => r.id === id)?.name || "—";
  const tableProps = { query: draft.query || "", onQuery: (v) => set("query", v), page: draft.page || 1, onPage: (v) => set("page", v) };
  function createPair() {
    go("pair-new");
  }
  if (route === "products") return /* @__PURE__ */ react_localized_default.createElement(ProductList, { ...{ business, cache, mutate, go, draft, setDraft, call } });
  if (["product-new", "product-variants", "product-detail"].includes(route)) return /* @__PURE__ */ react_localized_default.createElement(ProductEditor, { ...{ route, entity, business, cache, mutate, go, draft, setDraft } });
  if (route === "brands") return /* @__PURE__ */ react_localized_default.createElement(MasterList, { collection: "brands", ...{ business, draft, setDraft, mutate, go } });
  if (["brand-new", "brand-detail"].includes(route)) {
    if (route === "brand-detail" && !brand) return /* @__PURE__ */ react_localized_default.createElement(Empty, { action: /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => go("brands") }, "返回品牌列表") }, "未找到该品牌");
    const form = draft.form || brand || { name: "", owner: "", status: "启用" }, update = (k, v) => set("form", { ...form, [k]: v });
    return /* @__PURE__ */ react_localized_default.createElement(react_localized_default.Fragment, null, /* @__PURE__ */ react_localized_default.createElement(Card, { title: brand ? "品牌详情" : "新增品牌", actions: /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => go("brands") }, "返回品牌列表") }, brand && /* @__PURE__ */ react_localized_default.createElement(Details, { rows: [["品牌名称", brand.name], ["品牌所有者", brand.owner], ["状态", brand.status], ["创建时间", brand.createdAt || brand.created]] }), /* @__PURE__ */ react_localized_default.createElement("form", { className: "derp-form", onSubmit: async (e) => {
      e.preventDefault();
      const saved = { ...form, id: brand?.id || uid("BR"), createdAt: brand?.createdAt || (/* @__PURE__ */ new Date()).toISOString() };
      if (!await mutate({ type: "upsert", collection: "brands", record: saved })) return;
      setDraft({});
      go("brands");
    } }, /* @__PURE__ */ react_localized_default.createElement(Input, { label: "品牌名称", required: true, value: form.name, onChange: (v) => update("name", v) }), /* @__PURE__ */ react_localized_default.createElement(Input, { label: "品牌所有者", value: form.owner, onChange: (v) => update("owner", v) }), /* @__PURE__ */ react_localized_default.createElement(Select, { label: "品牌状态", value: form.status, onChange: (v) => update("status", v), options: ["启用", "停用", "不可用"] }), /* @__PURE__ */ react_localized_default.createElement(Field, { label: "品牌说明", wide: true }, /* @__PURE__ */ react_localized_default.createElement("textarea", { value: form.description || "", onChange: (e) => update("description", e.target.value) })), /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-form-footer" }, /* @__PURE__ */ react_localized_default.createElement(Button, { primary: true, type: "submit" }, "保存品牌")))), brand && /* @__PURE__ */ react_localized_default.createElement(Card, { title: "品牌产品" }, /* @__PURE__ */ react_localized_default.createElement(Table, { label: "品牌关联产品", rows: products.filter((p) => p.brandId === brand.id), columns: [{ key: "name", label: "产品名称" }, { key: "sku", label: "SKU", render: (p) => /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => go("product-detail", p.id) }, p.sku) }, { key: "owner", label: "负责人" }, { key: "status", label: "状态" }] })));
  }
  if (route === "pairing") {
    const rows = sources.map((s) => ({ ...s, id: `${s.storeId}|${s.id || s.msku || s.asin}`, platformId: s.id || s.msku || s.asin, pair: pairFor(pairs, s) })).filter((s) => !draft.pairStatus || (draft.pairStatus === "已配对" ? s.pair : !s.pair));
    return /* @__PURE__ */ react_localized_default.createElement(Card, { title: "产品配对", actions: /* @__PURE__ */ react_localized_default.createElement(Button, { primary: true, onClick: createPair }, "新增配对") }, /* @__PURE__ */ react_localized_default.createElement("p", { className: "derp-hint" }, "美国站平台商品为只读缓存。本地 SKU 配对按店铺和平台商品标识分别保存。"), /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-filterbar" }, /* @__PURE__ */ react_localized_default.createElement(Select, { label: "配对状态", value: draft.pairStatus, onChange: (v) => set("pairStatus", v), options: ["未配对", "已配对"] })), /* @__PURE__ */ react_localized_default.createElement(Table, { label: "平台产品配对", rows, ...tableProps, emptyAction: /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => go({ module: "settings", route: "connection" }) }, "连接或导入平台商品"), columns: [{ key: "store", label: "店铺" }, { key: "name", label: "平台商品" }, { key: "msku", label: "MSKU" }, { key: "asin", label: "ASIN" }, { key: "status", label: "状态", render: (s) => /* @__PURE__ */ react_localized_default.createElement(Badge, null, s.pair ? "已配对" : "未配对") }, { key: "sku", label: "本地 SKU", render: (s) => s.pair?.sku || "—" }, { key: "action", label: "操作", render: (s) => /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => s.pair ? go("pair-detail", s.pair.id) : go("pair-new", { storeId: s.storeId, platformId: s.platformId, msku: s.msku, asin: s.asin }) }, s.pair ? "详情" : "配对") }] }), /* @__PURE__ */ react_localized_default.createElement("h3", null, "已保存配对"), /* @__PURE__ */ react_localized_default.createElement(Table, { label: "已保存配对", rows: pairs, columns: [{ key: "storeId", label: "店铺" }, { key: "platformId", label: "平台标识" }, { key: "sku", label: "本地 SKU" }, { key: "actions", label: "操作", render: (p) => /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => go("pair-detail", p.id) }, "详情 / 编辑") }] }));
  }
  if (["pair-new", "pair-detail"].includes(route)) {
    if (route === "pair-detail" && !pair) return /* @__PURE__ */ react_localized_default.createElement(Empty, { action: /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => go("pairing") }, "返回配对列表") }, "未找到配对记录");
    const form = draft.form || pair || (typeof entity === "object" ? entity : { storeId: "", platformId: "", sku: "" });
    const update = (k, v) => set("form", { ...form, [k]: v });
    return /* @__PURE__ */ react_localized_default.createElement(Card, { title: "配对档案", actions: /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => go("pairing") }, "返回配对列表") }, /* @__PURE__ */ react_localized_default.createElement("form", { className: "derp-form", onSubmit: async (e) => {
      e.preventDefault();
      const saved = { ...form, productId: products.find((p) => p.sku === form.sku)?.id, sellerSku: sources.find((p) => p.storeId === form.storeId && p.id === form.platformId)?.sellerSku || sources.find((p) => p.storeId === form.storeId && p.id === form.platformId)?.sku || form.sellerSku, id: pair?.id || uid("PAIR"), updatedAt: (/* @__PURE__ */ new Date()).toISOString() };
      if (!await mutate({ type: "upsert", collection: "pairs", record: saved })) return;
      setDraft({});
      go("pair-detail", saved.id);
    } }, /* @__PURE__ */ react_localized_default.createElement(Select, { label: "店铺", value: form.storeId, options: Object.values(cache.stores || {}).map((s) => ({ value: s.id, label: s.name || s.id })), empty: "请选择店铺", required: true, onChange: (v) => update("storeId", v) }), /* @__PURE__ */ react_localized_default.createElement(Select, { label: "平台商品标识", value: form.platformId, options: sources.filter((s) => s.storeId === form.storeId).map((s) => ({ value: s.id || s.msku || s.asin, label: `${s.name || s.msku || s.asin} · ${s.id || s.msku || s.asin}` })), empty: "请选择平台商品", required: true, onChange: (v) => update("platformId", v) }), /* @__PURE__ */ react_localized_default.createElement(Select, { label: "本地 SKU", value: form.sku, options: products.filter((p) => !p.archivedAt || p.sku === form.sku).map((p) => ({ value: p.sku, label: `${p.sku} · ${p.name}` })), empty: "请选择 SKU", required: true, onChange: (v) => update("sku", v) }), /* @__PURE__ */ react_localized_default.createElement(Input, { label: "配对负责人", value: form.owner, onChange: (v) => update("owner", v) }), /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-form-footer" }, /* @__PURE__ */ react_localized_default.createElement(Button, { primary: true, type: "submit" }, "保存配对"), pair && /* @__PURE__ */ react_localized_default.createElement(Button, { danger: true, onClick: async () => {
      if (!await mutate({ type: "delete", collection: "pairs", id: pair.id })) return;
      go("pairing");
    } }, "解除配对"))));
  }
  return /* @__PURE__ */ react_localized_default.createElement(Empty, null, "页面未找到");
}

// src/shared/purchases.mjs
var purchaseStages = ["待提交", "待下单", "待到货", "已完成", "已作废"];
var purchaseQuantity = (p) => (p.items || []).reduce((n, i) => n + Number(i.quantity ?? i.qty ?? 0), 0);
var purchaseSubtotal = (p) => (p.items || []).reduce((n, i) => n + Number(i.quantity ?? i.qty ?? 0) * Number(i.price ?? 0), 0);
var purchaseTotal = (p) => Math.round((purchaseSubtotal(p) + Number(p.freight || 0) + Number(p.tax || 0) - Number(p.discount || 0)) * 100) / 100;
var arrivalStatus = (p) => Number(p.arrived || 0) <= 0 ? "未到货" : Number(p.arrived) >= purchaseQuantity(p) ? "全部到货" : "部分到货";
var paymentStatus = (p) => Number(p.paid || 0) <= 0 ? "未付款" : Number(p.paid) >= purchaseTotal(p) ? "已付款" : "部分付款";
function purchaseDate(p) {
  const v = String(p.createdAt || p.created || "");
  if (!v.includes("T")) return v.slice(0, 10);
  const d = new Date(v);
  return Number.isFinite(d.getTime()) ? [d.getFullYear(), String(d.getMonth() + 1).padStart(2, "0"), String(d.getDate()).padStart(2, "0")].join("-") : "";
}
function filterPurchases(rows, f = {}, b = {}) {
  const q = String(f.query || "").trim().toLowerCase();
  return rows.filter((p) => ["status", "supplierId", "warehouseId", "buyer", "storeId"].every((k) => !f[k] || p[k] === f[k]) && (!f.arrival || arrivalStatus(p) === f.arrival) && (!f.payment || paymentStatus(p) === f.payment) && (!f.country || (b.warehouses || []).find((w) => w.id === p.warehouseId)?.country === f.country) && (!f.urgent || !!p.urgent) && (!f.from || purchaseDate(p) >= f.from) && (!f.to || !!purchaseDate(p) && purchaseDate(p) <= f.to) && (!q || [p.number, ...(p.items || []).flatMap((i) => [i.sku, (b.products || []).find((x) => x.sku === i.sku)?.name])].some((v) => String(v || "").toLowerCase().includes(q))));
}
function purchaseMetrics(rows) {
  const active = rows.filter((p) => p.status === "待到货"), unpaid = {};
  for (const p of active) {
    const c = p.currency || "CNY";
    unpaid[c] = (unpaid[c] || 0) + Math.max(0, purchaseTotal(p) - Number(p.paid || 0));
  }
  for (const k in unpaid) unpaid[k] = Math.round(unpaid[k] * 100) / 100;
  return { count: rows.length, toPlace: rows.filter((p) => p.status === "待下单").length, toReceive: active.length, waiting: active.reduce((n, p) => n + Math.max(0, purchaseQuantity(p) - Number(p.arrived || 0)), 0), unpaid };
}
var purchaseImportFields = { number: "采购单号", supplierId: "供应商ID", warehouseId: "仓库ID", buyer: "采购员", expected: "预计到货日期", storeId: "店铺ID", sku: "SKU", quantity: "采购数量", price: "含税单价", currency: "采购币种", freight: "运费", discount: "优惠金额", tax: "额外税费", note: "采购备注", urgent: "加急" };
var csv = (rows) => "\uFEFF" + rows.map((row) => row.map((v) => `"${String(v ?? "").replaceAll('"', '""')}"`).join(",")).join("\r\n");
var purchaseImportTemplate = () => csv([Object.keys(purchaseImportFields)]);
function parsePurchaseImport(text, b) {
  const rows = parseDelimited(text);
  if (rows.length < 2 || rows.length > 1001) throw Error("导入需要1至1000条商品行");
  const alias = new Map(Object.entries(purchaseImportFields).flatMap(([k, v]) => [[k.toLowerCase(), k], [v.toLowerCase(), k]])), keys = rows[0].map((v) => alias.get(v.trim().toLowerCase()));
  if (keys.some((k) => !k) || new Set(keys).size !== keys.length || ["number", "supplierId", "warehouseId", "sku", "quantity", "price"].some((k) => !keys.includes(k))) throw Error("请使用采购单导入模板，列名不能重复");
  const groups2 = /* @__PURE__ */ new Map();
  for (const [index, cells] of rows.slice(1).entries()) {
    if (cells.length !== keys.length) throw Error(`第${index + 2}行列数不匹配`);
    const v = Object.fromEntries(keys.map((k, i) => [k, cells[i].trim()]));
    if (!v.number || !v.supplierId || !v.warehouseId || !v.sku) throw Error("采购单号、供应商、仓库和SKU不能为空");
    if ((b.purchases || []).some((p2) => p2.number === v.number)) throw Error("采购单号已存在，请在详情编辑");
    const su = (b.suppliers || []).find((s) => s.id === v.supplierId), w = (b.warehouses || []).find((w2) => w2.id === v.warehouseId);
    if (!su || su.status === "停用" || !w || w.status === "停用") throw Error("供应商或仓库不存在 / 已停用");
    if (!(b.products || []).some((p2) => p2.sku === v.sku)) throw Error("采购SKU不存在");
    const quantity = Number(v.quantity), price = Number(v.price);
    if (!v.quantity || !Number.isFinite(quantity) || quantity <= 0 || quantity > Number.MAX_SAFE_INTEGER) throw Error("采购数量无效");
    if (v.price === "" || !Number.isFinite(price) || price < 0) throw Error("含税单价无效");
    const meta = { ...v };
    delete meta.sku;
    delete meta.quantity;
    delete meta.price;
    meta.currency = v.currency || "CNY";
    if (!["CNY", "USD"].includes(meta.currency)) throw Error("采购币种无效");
    for (const k of ["freight", "discount", "tax"]) {
      meta[k] = v[k] == null || v[k] === "" ? 0 : Number(v[k]);
      if (!Number.isFinite(meta[k]) || meta[k] < 0) throw Error("采购费用无效");
    }
    if (v.expected && (!/^\d{4}-\d{2}-\d{2}$/.test(v.expected) || !Number.isFinite(Date.parse(v.expected)) || (/* @__PURE__ */ new Date(v.expected + "T00:00:00Z")).toISOString().slice(0, 10) !== v.expected)) throw Error("预计到货日期无效");
    if (v.urgent && !["true", "false", "1", "0", "是", "否"].includes(v.urgent)) throw Error("加急字段应为是/否");
    meta.urgent = ["true", "1", "是"].includes(v.urgent);
    let p = groups2.get(v.number);
    if (p) {
      const old = { ...p };
      for (const k of ["id", "createdAt", "status", "items"]) delete old[k];
      if (JSON.stringify(old) !== JSON.stringify(meta)) throw Error("同一采购单的基本信息不一致");
      if (p.items.some((i) => i.sku === v.sku)) throw Error("同一采购单SKU不能重复");
    } else {
      p = { ...meta, id: crypto.randomUUID(), status: "待提交", createdAt: (/* @__PURE__ */ new Date()).toISOString(), items: [] };
      groups2.set(v.number, p);
    }
    p.items.push({ sku: v.sku, quantity, price });
  }
  const purchases = [...groups2.values()];
  if (purchases.some((p) => !Number.isFinite(purchaseTotal(p)) || purchaseTotal(p) < 0)) throw Error("优惠不能超过采购总额");
  return purchases.map((record2) => ({ type: "upsert", collection: "purchases", record: record2 }));
}
function purchaseCsv(purchases) {
  const extra = ["status", "arrived", "paid"], keys = [...Object.keys(purchaseImportFields), ...extra];
  return csv([keys, ...purchases.flatMap((p) => (p.items || []).map((i) => keys.map((k) => ["sku", "quantity", "price"].includes(k) ? i[k] : p[k] ?? "")))]);
}
var esc = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
function purchasePrint(purchases, b) {
  return `<!doctype html><html lang="zh-CN"><meta charset="utf-8"><title>采购单打印</title><style>body{font-family:sans-serif;color:#122344;margin:24px}table{width:100%;border-collapse:collapse}td,th{border:1px solid #ccd5e5;padding:8px;text-align:left}section{break-after:page}section:last-child{break-after:auto}@media print{button{display:none}}</style><button onclick="window.print()">打印</button>${purchases.map((p) => `<section><h1>采购单 ${esc(p.number || p.id)}</h1><p>状态：${esc(p.status)}　供应商：${esc((b.suppliers || []).find((s) => s.id === p.supplierId)?.name)}　仓库：${esc((b.warehouses || []).find((w) => w.id === p.warehouseId)?.name)}</p><p>采购员：${esc(p.buyer)}　预计到货：${esc(p.expected)}　币种：${esc(p.currency || "CNY")}</p><table><tr><th>商品 / SKU</th><th>数量</th><th>含税单价</th><th>金额</th></tr>${(p.items || []).map((i) => `<tr><td>${esc((b.products || []).find((x) => x.sku === i.sku)?.name)} / ${esc(i.sku)}</td><td>${esc(i.quantity)}</td><td>${esc(i.price)}</td><td>${esc(Math.round(i.quantity * i.price * 100) / 100)}</td></tr>`).join("")}</table><p>商品金额 ${esc(purchaseSubtotal(p))}　运费 ${esc(p.freight || 0)}　额外税费 ${esc(p.tax || 0)}　优惠 ${esc(p.discount || 0)}</p><h2>采购总额 ${esc(p.currency || "CNY")} ${esc(purchaseTotal(p))}</h2><p>采购备注：${esc(p.note)}</p></section>`).join("")}</html>`;
}
var availablePurchaseActions = (docs) => docs.length ? ["submit", "place", "receive", "void", "urgent"].filter((a) => docs.every((p) => a === "submit" ? p.status === "待提交" : a === "place" ? p.status === "待下单" : a === "receive" ? p.status === "待到货" : a === "void" ? ["待提交", "待下单", "待到货", "已完成"].includes(p.status) : ["待提交", "待下单", "待到货"].includes(p.status))) : [];

// src/client/PurchaseTools.jsx
function PurchaseActionDialog({ action, purchases, mutate, onClose }) {
  const [error, setError] = (0, react_localized_exports.useState)(""), [busy, setBusy] = (0, react_localized_exports.useState)(false), labels = { submit: "提交采购单", place: "下单", receive: "标记已收货", void: "作废采购单", urgent: "加急" };
  return /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-product-overlay" }, /* @__PURE__ */ react_localized_default.createElement("section", { className: "derp-card derp-product-dialog", role: "dialog", "aria-modal": "true", "aria-label": "确认采购操作" }, /* @__PURE__ */ react_localized_default.createElement("h2", null, "确认", labels[action]), /* @__PURE__ */ react_localized_default.createElement("p", null, "本次处理 ", purchases.length, " 笔采购单。全部校验成功后一次保存。"), action === "receive" && /* @__PURE__ */ react_localized_default.createElement("p", { className: "derp-hint" }, "将剩余待到货数量全部登记为已收货，不直接增加仓库库存。实际分批到货请进入详情登记。"), action === "void" && /* @__PURE__ */ react_localized_default.createElement("p", { className: "derp-hint" }, "仅将采购单标记为已作废，并保留历史。已有到货、付款、库存、流水及关联单据均保持原值；不会自动退货、退款或冲销库存。"), /* @__PURE__ */ react_localized_default.createElement(Table, { label: "待处理采购单", rows: purchases, columns: [{ key: "number", label: "采购单号" }, { key: "status", label: "当前状态" }] }), error && /* @__PURE__ */ react_localized_default.createElement(ErrorBox, { error: { message: error }, onClose: () => setError("") }), /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-toolbar" }, /* @__PURE__ */ react_localized_default.createElement(Button, { disabled: busy, onClick: () => onClose(false) }, "取消"), /* @__PURE__ */ react_localized_default.createElement(Button, { primary: true, disabled: busy, onClick: async () => {
    setBusy(true);
    try {
      if (await mutate({ type: "purchaseAction", action, ids: purchases.map((p) => p.id), expectedUpdated: Object.fromEntries(purchases.map((p) => [p.id, p.updated])) }, { throwOnError: true })) onClose(true);
      else setError("操作没有保存，请核对页面错误；选择和原资料已保留");
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  } }, "确认采购操作"))));
}
function PurchaseImport({ business, mutate, onClose }) {
  const [text, setText] = (0, react_localized_exports.useState)(""), [preview, setPreview] = (0, react_localized_exports.useState)(null), [error, setError] = (0, react_localized_exports.useState)(""), [busy, setBusy] = (0, react_localized_exports.useState)(false);
  return /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-product-overlay" }, /* @__PURE__ */ react_localized_default.createElement("section", { className: "derp-card derp-product-dialog", role: "dialog", "aria-modal": "true", "aria-label": "导入采购单" }, /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-toolbar" }, /* @__PURE__ */ react_localized_default.createElement("h2", null, "导入采购单"), /* @__PURE__ */ react_localized_default.createElement(Button, { disabled: busy, onClick: onClose }, "关闭"), /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => download(purchaseImportTemplate(), "采购单导入模板.csv") }, "下载采购模板")), /* @__PURE__ */ react_localized_default.createElement("p", { className: "derp-hint" }, "CSV / TSV，每行一个SKU；相同采购单号合并。供应商和仓库填写本地ID，全部校验后生成待提交采购单，不覆盖已有采购单。"), /* @__PURE__ */ react_localized_default.createElement("fieldset", { className: "derp-action-scope", disabled: busy }, /* @__PURE__ */ react_localized_default.createElement(Field, { label: "选择采购文件" }, /* @__PURE__ */ react_localized_default.createElement("input", { "aria-label": "选择采购文件", type: "file", accept: ".csv,.tsv", onChange: async (e) => {
    try {
      const file = e.target.files?.[0];
      if (!file) return;
      if (file.size > 4e6) throw Error("文件不能超过4MB");
      setText(await file.text());
      setPreview(null);
      setError("");
    } catch (e2) {
      setError(e2.message);
    }
  } })), /* @__PURE__ */ react_localized_default.createElement(Field, { label: "采购导入内容" }, /* @__PURE__ */ react_localized_default.createElement("textarea", { "aria-label": "采购导入内容", rows: "7", value: text, onChange: (e) => {
    setText(e.target.value);
    setPreview(null);
  } })), error && /* @__PURE__ */ react_localized_default.createElement(ErrorBox, { error: { message: error }, onClose: () => setError("") }), /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-toolbar" }, /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => {
    try {
      setPreview(parsePurchaseImport(text, business));
      setError("");
    } catch (e) {
      setPreview(null);
      setError(e.message);
    }
  } }, "校验采购导入"), /* @__PURE__ */ react_localized_default.createElement(Button, { primary: true, disabled: !preview, onClick: async () => {
    setBusy(true);
    try {
      if (await mutate({ type: "batch", operations: preview }, { throwOnError: true })) onClose();
      else setError("采购单未保存，导入内容已保留");
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  } }, "确认导入采购单"))), preview && /* @__PURE__ */ react_localized_default.createElement(Table, { label: "采购导入预览", rows: preview.map((o) => o.record), columns: [{ key: "number", label: "采购单号" }, { key: "status", label: "采购状态" }, { key: "buyer", label: "采购员" }] })));
}
function PurchasePrint({ purchases, business, onClose }) {
  const [error, setError] = (0, react_localized_exports.useState)("");
  return /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-product-overlay" }, /* @__PURE__ */ react_localized_default.createElement("section", { className: "derp-card derp-product-dialog", role: "dialog", "aria-modal": "true", "aria-label": "采购单打印预览" }, /* @__PURE__ */ react_localized_default.createElement("h2", null, "采购单打印预览"), /* @__PURE__ */ react_localized_default.createElement("p", null, "将打印 ", purchases.length, " 笔已保存的采购单及真实商品明细。"), /* @__PURE__ */ react_localized_default.createElement(Table, { label: "打印采购单", rows: purchases, columns: [{ key: "number", label: "采购单号" }, { key: "status", label: "采购状态" }] }), error && /* @__PURE__ */ react_localized_default.createElement(ErrorBox, { error: { message: error }, onClose: () => setError("") }), /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-toolbar" }, /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: onClose }, "关闭"), /* @__PURE__ */ react_localized_default.createElement(Button, { primary: true, onClick: () => {
    try {
      const html = purchasePrint(purchases, business), popup = window.open("about:blank", "_blank", "width=1000,height=750");
      if (!popup) throw Error("打印窗口被阻止，请下载采购打印文件");
      popup.document.open();
      popup.document.write(html);
      popup.document.close();
      popup.focus();
      popup.print();
    } catch (e) {
      setError(e.message);
    }
  } }, "打开采购打印窗口"), /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => download(purchasePrint(purchases, business), "采购单打印.html", "text/html;charset=utf-8") }, "下载采购打印文件"))));
}

// src/client/PurchaseList.jsx
function PurchaseList({ business, cache = {}, draft, setDraft, mutate, go, entity }) {
  const [tool, setTool] = (0, react_localized_exports.useState)(null), [action, setAction] = (0, react_localized_exports.useState)(null), [actionRows, setActionRows] = (0, react_localized_exports.useState)(null), purchases = business.purchases || [], suppliers = business.suppliers || [], warehouses = business.warehouses || [], products = business.products || [], f = { ...draft, status: draft.status ?? entity?.status ?? "" }, filtered = filterPurchases(purchases, f, business), selected = new Set(draft.selected || []), chosen = filtered.filter((p) => selected.has(p.id)), stats = purchaseMetrics(filtered), lookup = (rows, id) => rows.find((r) => r.id === id)?.name || "—", set = (k, v) => setDraft({ ...draft, [k]: v, selected: [], page: 1 });
  const can = (action2) => availablePurchaseActions(chosen).includes(action2);
  const openAction = (action2, rows) => {
    setActionRows(rows || null);
    setAction(action2);
  };
  const stores = [...new Map([...Object.values(cache.stores || {}).map((s) => [s.id, { value: s.id, label: s.name || s.id }]), ...purchases.filter((p) => p.storeId).map((p) => [p.storeId, { value: p.storeId, label: p.storeId }])]).values()];
  const stage = f.status || "", toolbar = [...!stage || stage === "待提交" ? [["submit", "批量提交"]] : [], ...!stage || stage === "待下单" ? [["place", "批量下单"]] : [], ...!stage || stage === "待到货" ? [["receive", "批量已收货"]] : [], ...!stage || ["待提交", "待下单", "待到货", "已完成"].includes(stage) ? [["void", "批量作废"]] : []];
  return /* @__PURE__ */ react_localized_default.createElement(react_localized_default.Fragment, null, /* @__PURE__ */ react_localized_default.createElement(Kpis, { items: [["采购单", stats.count, "当前筛选范围"], ["待下单", stats.toPlace], ["待到货", stats.toReceive], ["待到货数量", fmt(stats.waiting)], ["执行中采购未付", Object.keys(stats.unpaid).length ? Object.entries(stats.unpaid).map(([c, v]) => money(v, c)).join(" / ") : null, "已下单未付，币种分开统计"]] }), /* @__PURE__ */ react_localized_default.createElement(Card, { title: "采购单", actions: /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-toolbar" }, /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => setTool("import") }, "导入采购单"), /* @__PURE__ */ react_localized_default.createElement(Button, { primary: true, onClick: () => go("purchase-new") }, "新建采购单")) }, /* @__PURE__ */ react_localized_default.createElement(Tabs, { active: stage, items: ["", ...purchaseStages].map((s) => [s, `${s || "全部"} ${s ? purchases.filter((p) => p.status === s).length : purchases.length}`]), onChange: (v) => set("status", v) }), /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-purchase-filters" }, /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-filterbar" }, /* @__PURE__ */ react_localized_default.createElement(Select, { label: "到货状态", value: f.arrival, options: ["未到货", "部分到货", "全部到货"], onChange: (v) => set("arrival", v) }), /* @__PURE__ */ react_localized_default.createElement(Select, { label: "付款状态", value: f.payment, options: ["未付款", "部分付款", "已付款"], onChange: (v) => set("payment", v) }), /* @__PURE__ */ react_localized_default.createElement(Select, { label: "国家（地区）", value: f.country, options: [...new Set(warehouses.map((w) => w.country).filter(Boolean))], onChange: (v) => set("country", v) }), /* @__PURE__ */ react_localized_default.createElement(Select, { label: "所属店铺", value: f.storeId, options: stores, onChange: (v) => set("storeId", v) }), /* @__PURE__ */ react_localized_default.createElement(Select, { label: "供应商", value: f.supplierId, options: suppliers.map((s) => ({ value: s.id, label: s.name })), onChange: (v) => set("supplierId", v) }), /* @__PURE__ */ react_localized_default.createElement(Select, { label: "采购仓库", value: f.warehouseId, options: warehouses.map((w) => ({ value: w.id, label: w.name })), onChange: (v) => set("warehouseId", v) }), /* @__PURE__ */ react_localized_default.createElement(Select, { label: "采购员筛选", value: f.buyer, options: [...new Set(purchases.map((p) => p.buyer).filter(Boolean))], onChange: (v) => set("buyer", v) }), /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => setDraft({ ...draft, moreFilters: !draft.moreFilters }) }, "更多筛选"), /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => setDraft({ status: "", selected: [] }) }, "重置采购筛选")), /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-filterbar" }, /* @__PURE__ */ react_localized_default.createElement(Input, { label: "采购创建开始日期", type: "date", value: f.from, max: f.to, onChange: (v) => set("from", v) }), /* @__PURE__ */ react_localized_default.createElement(Input, { label: "采购创建结束日期", type: "date", value: f.to, min: f.from, onChange: (v) => set("to", v) }), /* @__PURE__ */ react_localized_default.createElement(Input, { label: "采购单号 / SKU / 商品名称", value: f.query, onChange: (v) => set("query", v), placeholder: "采购单号 / SKU / 商品名称" }), f.moreFilters && /* @__PURE__ */ react_localized_default.createElement("label", { className: "derp-purchase-check" }, /* @__PURE__ */ react_localized_default.createElement("input", { type: "checkbox", "aria-label": "仅加急采购", checked: !!f.urgent, onChange: (e) => set("urgent", e.target.checked) }), "仅加急采购"))), /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-bulk derp-purchase-bulk" }, /* @__PURE__ */ react_localized_default.createElement("b", null, "已选 ", chosen.length, " 笔"), /* @__PURE__ */ react_localized_default.createElement("span", null, !chosen.length ? "请先勾选单据；表头勾选当前筛选结果" : !availablePurchaseActions(chosen).length ? "所选单据无共同可用操作，请按状态筛选后选择" : "仅启用所选单据共同支持的操作"), toolbar.map(([key, label]) => /* @__PURE__ */ react_localized_default.createElement(Button, { key, danger: key === "void", primary: key === "submit" || key === "place", disabled: !can(key), title: !chosen.length ? "请先勾选采购单" : !can(key) ? "所选单据状态不支持此操作，请选择相同状态的单据" : label, onClick: () => openAction(key) }, label)), /* @__PURE__ */ react_localized_default.createElement(Button, { disabled: !can("urgent"), onClick: () => openAction("urgent") }, "加急"), /* @__PURE__ */ react_localized_default.createElement(Button, { disabled: !chosen.length, onClick: () => setTool("print") }, "打印采购单"), /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => download(purchaseCsv(chosen.length ? chosen : filtered), "采购单.csv") }, "导出采购单")), /* @__PURE__ */ react_localized_default.createElement(Table, { label: "采购单列表", rows: filtered, selection: chosen.map((p) => p.id), onSelection: (selected2) => setDraft({ ...draft, selected: selected2 }), page: draft.page || 1, onPage: (page) => setDraft({ ...draft, page }), emptyAction: /* @__PURE__ */ react_localized_default.createElement(Button, { primary: true, onClick: () => go("purchase-new") }, "创建第一个采购单"), columns: [
    { key: "number", label: "采购单号", render: (p) => /* @__PURE__ */ react_localized_default.createElement(react_localized_default.Fragment, null, /* @__PURE__ */ react_localized_default.createElement(Button, { source: true, onClick: () => go("purchase-detail", p.id) }, p.number || p.id), /* @__PURE__ */ react_localized_default.createElement("small", null, "预计到货 ", p.expected || "—"), p.urgent && /* @__PURE__ */ react_localized_default.createElement(Badge, null, "加急")) },
    { key: "status", label: "采购状态", render: (p) => /* @__PURE__ */ react_localized_default.createElement(Badge, null, p.status) },
    { key: "supplierId", label: "供应商", render: (p) => /* @__PURE__ */ react_localized_default.createElement(Button, { source: true, onClick: () => go("supplier-detail", p.supplierId) }, lookup(suppliers, p.supplierId)) },
    { key: "warehouseId", label: "采购仓库", render: (p) => lookup(warehouses, p.warehouseId) },
    { key: "buyer", label: "采购员" },
    { key: "items", label: "采购产品", render: (p) => /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-purchase-products" }, (p.items || []).slice(0, 2).map((i, n) => {
      const product = products.find((x) => x.sku === i.sku) || { sku: i.sku };
      return /* @__PURE__ */ react_localized_default.createElement("div", { key: n }, /* @__PURE__ */ react_localized_default.createElement(Thumbnail, { product }), /* @__PURE__ */ react_localized_default.createElement("span", null, product.name || i.sku, /* @__PURE__ */ react_localized_default.createElement("small", null, i.sku)));
    }), p.items?.length > 2 && /* @__PURE__ */ react_localized_default.createElement("small", null, "另 ", p.items.length - 2, " 个SKU")) },
    { key: "quantity", label: "采购量", render: purchaseQuantity },
    { key: "arrived", label: "到货量", render: (p) => p.arrived || 0 },
    { key: "waiting", label: "待到货量", render: (p) => Math.max(0, purchaseQuantity(p) - Number(p.arrived || 0)) },
    { key: "total", label: "采购总额", render: (p) => money(purchaseTotal(p), p.currency) },
    { key: "paid", label: "已付款", render: (p) => money(p.paid || 0, p.currency) },
    { key: "payment", label: "付款状态", render: paymentStatus },
    { key: "action", label: "操作", render: (p) => /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-toolbar" }, /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => go("purchase-detail", p.id) }, "详情"), availablePurchaseActions([p]).filter((a) => a !== "urgent").map((a) => /* @__PURE__ */ react_localized_default.createElement(Button, { key: a, danger: a === "void", onClick: () => openAction(a, [p]) }, { submit: "提交", place: "下单", receive: "已收货", void: "作废" }[a])), p.status !== "已作废" && /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => go("purchase-payment", p.id) }, "付款")) }
  ] })), action && /* @__PURE__ */ react_localized_default.createElement(PurchaseActionDialog, { action, purchases: actionRows || chosen, mutate, onClose: (saved) => {
    setAction(null);
    if (saved) setDraft({ ...draft, selected: [] });
  } }), tool === "import" && /* @__PURE__ */ react_localized_default.createElement(PurchaseImport, { business, mutate, onClose: () => setTool(null) }), " ", tool === "print" && /* @__PURE__ */ react_localized_default.createElement(PurchasePrint, { purchases: chosen, business, onClose: () => setTool(null) }));
}

// src/shared/purchase-picker.mjs
function filterPurchaseProducts(products, { supplierId = "", query = "", category = "", brandId = "", supplierFilter = "" } = {}) {
  const q = query.trim().toLowerCase();
  return products.filter((p) => !p.archivedAt && p.status !== "停用" && (!p.supplierId || p.supplierId === supplierId) && (!supplierFilter || (supplierFilter === "unassigned" ? !p.supplierId : p.supplierId === supplierFilter)) && (!category || p.category === category) && (!brandId || p.brandId === brandId) && (!q || [p.name, p.sku, p.barcode].some((v) => String(v || "").toLowerCase().includes(q))));
}
function mergePurchaseItems(items, products, selectedIds, quantity = 1, supplierId = "") {
  const n = Number(quantity);
  if (!Number.isFinite(n) || n <= 0) throw Error("批量采购数量必须为正数");
  const allowed = new Set(filterPurchaseProducts(products, { supplierId }).map((p) => p.id)), ids = new Set(selectedIds), seen = new Set(items.map((i) => i.sku)), next = [...items];
  for (const p of products) if (allowed.has(p.id) && ids.has(p.id) && !seen.has(p.sku)) {
    next.push({ sku: p.sku, quantity: n, price: p.quote ?? p.cost ?? 0 });
    seen.add(p.sku);
  }
  return next;
}

// src/client/PurchasePicker.jsx
function PurchasePicker({ business, supplierId, items, onAdd, onClose }) {
  const [filters, setFilters] = (0, react_localized_exports.useState)({}), [selected, setSelected] = (0, react_localized_exports.useState)([]), [page, setPage] = (0, react_localized_exports.useState)(1), [quantity, setQuantity] = (0, react_localized_exports.useState)(1), [error, setError] = (0, react_localized_exports.useState)("");
  const products = business.products || [], existing = new Set(items.map((i) => i.sku)), rows = filterPurchaseProducts(products, { ...filters, supplierId }), pages = Math.max(1, Math.ceil(rows.length / 20)), current = Math.min(page, pages), slice = rows.slice((current - 1) * 20, current * 20), selectable = rows.filter((p) => !existing.has(p.sku)), pageRows = slice.filter((p) => !existing.has(p.sku)), picked = new Set(selected), toggle = (p) => setSelected(picked.has(p.id) ? selected.filter((id) => id !== p.id) : [...selected, p.id]), set = (k, v) => {
    setFilters({ ...filters, [k]: v });
    setPage(1);
  }, choose = (rs) => setSelected([.../* @__PURE__ */ new Set([...selected, ...rs.map((p) => p.id)])]);
  return /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-product-overlay" }, /* @__PURE__ */ react_localized_default.createElement("section", { className: "derp-card derp-product-dialog derp-picker", role: "dialog", "aria-modal": "true", "aria-label": "批量选择采购商品" }, /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-toolbar" }, /* @__PURE__ */ react_localized_default.createElement("h2", null, "选择采购商品"), /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: onClose }, "关闭")), /* @__PURE__ */ react_localized_default.createElement("p", { className: "derp-hint" }, "仅显示当前供应商及未指定供应商的可采购产品。跨页勾选会保留，已添加的 SKU 不会重复加入。"), /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-filterbar" }, /* @__PURE__ */ react_localized_default.createElement(Input, { label: "搜索商品名称 / SKU / 条码", value: filters.query, onChange: (v) => set("query", v) }), /* @__PURE__ */ react_localized_default.createElement(Select, { label: "商品供应商", value: filters.supplierFilter, options: [{ value: "unassigned", label: "未指定供应商" }, ...(business.suppliers || []).filter((s) => s.id === supplierId).map((s) => ({ value: s.id, label: s.name }))], onChange: (v) => set("supplierFilter", v) }), /* @__PURE__ */ react_localized_default.createElement(Select, { label: "商品分类", value: filters.category, options: [...new Set(products.map((p) => p.category).filter(Boolean))], onChange: (v) => set("category", v) }), /* @__PURE__ */ react_localized_default.createElement(Select, { label: "商品品牌", value: filters.brandId, options: (business.brands || []).map((b) => ({ value: b.id, label: b.name })), onChange: (v) => set("brandId", v) })), /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-bulk" }, /* @__PURE__ */ react_localized_default.createElement("b", null, "已选 ", selected.length, " 件商品"), /* @__PURE__ */ react_localized_default.createElement(Button, { disabled: !pageRows.length, onClick: () => choose(pageRows) }, "勾选当前页"), /* @__PURE__ */ react_localized_default.createElement(Button, { disabled: !selectable.length, onClick: () => choose(selectable) }, "勾选全部筛选结果（", selectable.length, "）"), /* @__PURE__ */ react_localized_default.createElement(Button, { disabled: !selected.length, onClick: () => setSelected([]) }, "清空选择")), /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-table-scroll" }, /* @__PURE__ */ react_localized_default.createElement("table", { className: "derp-table", "aria-label": "可采购商品" }, /* @__PURE__ */ react_localized_default.createElement("thead", null, /* @__PURE__ */ react_localized_default.createElement("tr", null, /* @__PURE__ */ react_localized_default.createElement("th", null, "选择"), /* @__PURE__ */ react_localized_default.createElement("th", null, "商品 / SKU"), /* @__PURE__ */ react_localized_default.createElement("th", null, "供应商"), /* @__PURE__ */ react_localized_default.createElement("th", null, "含税报价"), /* @__PURE__ */ react_localized_default.createElement("th", null, "单位"), /* @__PURE__ */ react_localized_default.createElement("th", null, "单箱数量"))), /* @__PURE__ */ react_localized_default.createElement("tbody", null, slice.map((p) => /* @__PURE__ */ react_localized_default.createElement("tr", { key: p.id }, /* @__PURE__ */ react_localized_default.createElement("td", null, /* @__PURE__ */ react_localized_default.createElement(Checkbox, { label: `选择商品 ${p.sku}`, disabled: existing.has(p.sku), checked: picked.has(p.id) || existing.has(p.sku), onChange: () => toggle(p) })), /* @__PURE__ */ react_localized_default.createElement("td", null, /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-purchase-products" }, /* @__PURE__ */ react_localized_default.createElement("div", null, /* @__PURE__ */ react_localized_default.createElement(Thumbnail, { product: p }), /* @__PURE__ */ react_localized_default.createElement("span", null, p.name, /* @__PURE__ */ react_localized_default.createElement("small", null, p.sku, " ", existing.has(p.sku) ? "· 已添加" : ""))))), /* @__PURE__ */ react_localized_default.createElement("td", null, (business.suppliers || []).find((s) => s.id === p.supplierId)?.name || "未指定供应商"), /* @__PURE__ */ react_localized_default.createElement("td", null, p.quote ?? p.cost ?? 0), /* @__PURE__ */ react_localized_default.createElement("td", null, p.unit || "—"), /* @__PURE__ */ react_localized_default.createElement("td", null, p.cartonQuantity ?? "—")))))), !rows.length && /* @__PURE__ */ react_localized_default.createElement("p", { className: "derp-empty" }, "当前供应商或筛选条件下没有可采购商品，请调整筛选或先维护产品供应商。"), /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-pagination" }, /* @__PURE__ */ react_localized_default.createElement("span", null, "共 ", rows.length, " 条"), /* @__PURE__ */ react_localized_default.createElement(Button, { disabled: current <= 1, onClick: () => setPage(current - 1) }, "上一页"), /* @__PURE__ */ react_localized_default.createElement("span", null, current, " / ", pages), /* @__PURE__ */ react_localized_default.createElement(Button, { disabled: current >= pages, onClick: () => setPage(current + 1) }, "下一页")), selected.length > 0 && /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-picker-selected", "aria-label": "已选商品" }, products.filter((p) => picked.has(p.id)).map((p) => /* @__PURE__ */ react_localized_default.createElement(Button, { key: p.id, onClick: () => toggle(p), "aria-label": `移除选择 ${p.sku}` }, p.name, " / ", p.sku, " ×"))), error && /* @__PURE__ */ react_localized_default.createElement(ErrorBox, { error: { message: error }, onClose: () => setError("") }), /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-toolbar" }, /* @__PURE__ */ react_localized_default.createElement(Input, { label: "所选商品采购数量", type: "number", min: "0.001", step: "any", value: quantity, onChange: setQuantity }), /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: onClose }, "取消"), /* @__PURE__ */ react_localized_default.createElement(Button, { primary: true, disabled: !selected.length, onClick: () => {
    try {
      onAdd(mergePurchaseItems(items, products, selected, quantity, supplierId));
      onClose();
    } catch (e) {
      setError(e.message);
    }
  } }, "添加所选商品（", selected.length, "）"))));
}

// src/client/PurchaseEditor.jsx
function PurchaseEditor({ business, cache = {}, entity, draft, setDraft, mutate, go }) {
  const purchase = (business.purchases || []).find((p) => p.id === entity), products = business.products || [], suppliers = business.suppliers || [], warehouses = business.warehouses || [], [picker, setPicker] = (0, react_localized_exports.useState)(false), [error, setError] = (0, react_localized_exports.useState)("");
  if (entity && !purchase) return /* @__PURE__ */ react_localized_default.createElement(Empty, { action: /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => go("purchases") }, "返回采购单列表") }, "未找到采购单");
  if (purchase && ["已完成", "已作废"].includes(purchase.status)) return /* @__PURE__ */ react_localized_default.createElement(Empty, { action: /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => go("purchase-detail", purchase.id) }, "查看采购单详情") }, "已完成或已作废采购单不能编辑");
  const form = draft.form || purchase || { id: uid("PO"), number: "", supplierId: "", warehouseId: "", buyer: "", storeId: "", currency: "CNY", status: "待提交", expected: "", settlement: "", items: [], freight: 0, discount: 0, tax: 0, urgent: false, createdAt: (/* @__PURE__ */ new Date()).toISOString() }, items = form.items || [], update = (k, v) => setDraft((d) => ({ ...d, form: { ...d.form || form, [k]: v } })), supplier = suppliers.find((s) => s.id === form.supplierId), locked = !!purchase && (Number(purchase.arrived) > 0 || Number(purchase.paid) > 0 || (business.movements || []).some((m) => m.purchaseId === purchase.id));
  const stores = [...new Map([...Object.values(cache.stores || {}).map((s) => [s.id, { value: s.id, label: s.name || s.id }]), ...form.storeId ? [[form.storeId, { value: form.storeId, label: form.storeId }]] : []]).values()];
  const line = (index, k, v) => update("items", items.map((i, n) => n === index ? { ...i, [k]: v } : i));
  const save = async (e) => {
    e.preventDefault();
    setError("");
    if (!items.length) {
      setError("请添加采购商品");
      return;
    }
    const saved = { ...form, id: purchase?.id || form.id, number: form.number?.trim() || `PO-${Date.now()}-${form.id.slice(-6)}`, status: purchase?.status || "待提交", settlement: form.settlement || supplier?.settlement || "" };
    if (await mutate({ type: "upsert", collection: "purchases", record: saved })) {
      setDraft({});
      if (purchase) go("purchase-detail", saved.id);
      else go("purchases", { status: "待提交" });
    }
  };
  return /* @__PURE__ */ react_localized_default.createElement(react_localized_default.Fragment, null, /* @__PURE__ */ react_localized_default.createElement("form", { className: "derp-purchase-editor", onSubmit: save }, /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-toolbar derp-purchase-editor-actions" }, /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => go("purchases") }, "返回采购单列表"), /* @__PURE__ */ react_localized_default.createElement(Button, { primary: true, type: "submit" }, purchase ? "保存采购单修改" : "生成采购单"), /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => {
    setDraft({});
    setError("");
  } }, "撤销采购修改")), /* @__PURE__ */ react_localized_default.createElement("p", { className: "derp-hint" }, "生成后持久保存到待提交列表，再提交、下单和登记收货。产品单价为含税单价，额外税费单独汇总。"), error && /* @__PURE__ */ react_localized_default.createElement(ErrorBox, { error: { message: error }, onClose: () => setError("") }), /* @__PURE__ */ react_localized_default.createElement(Card, { title: "基本信息" }, /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-form" }, /* @__PURE__ */ react_localized_default.createElement(Input, { label: "采购单号", value: form.number, placeholder: "留空自动生成", onChange: (v) => update("number", v) }), /* @__PURE__ */ react_localized_default.createElement(Select, { label: "供应商", required: true, disabled: locked, value: form.supplierId, empty: "请选择供应商", options: suppliers.filter((s) => !s.archivedAt && s.status !== "停用" || s.id === form.supplierId).map((s) => ({ value: s.id, label: s.name })), onChange: (v) => setDraft((d) => ({ ...d, form: { ...d.form || form, supplierId: v, settlement: suppliers.find((s) => s.id === v)?.settlement || "" } })) }), /* @__PURE__ */ react_localized_default.createElement(Select, { label: "采购仓库", required: true, disabled: locked, value: form.warehouseId, empty: "请选择采购仓库", options: warehouses.filter((w) => w.status !== "停用" || w.id === form.warehouseId).map((w) => ({ value: w.id, label: w.name })), onChange: (v) => update("warehouseId", v) }), /* @__PURE__ */ react_localized_default.createElement(Input, { label: "采购员", required: true, value: form.buyer, onChange: (v) => update("buyer", v) }), /* @__PURE__ */ react_localized_default.createElement(Select, { label: "所属店铺", value: form.storeId, empty: "未关联店铺", options: stores, onChange: (v) => update("storeId", v) }), /* @__PURE__ */ react_localized_default.createElement(Input, { label: "预计到货日期", required: true, type: "date", value: form.expected, onChange: (v) => update("expected", v) }), /* @__PURE__ */ react_localized_default.createElement(Select, { label: "采购币种", value: form.currency, empty: "请选择", options: ["CNY", "USD"], onChange: (v) => update("currency", v) }), /* @__PURE__ */ react_localized_default.createElement(Input, { label: "结算方式", value: form.settlement || supplier?.settlement, onChange: (v) => update("settlement", v) }))), /* @__PURE__ */ react_localized_default.createElement(Card, { title: "采购商品", actions: /* @__PURE__ */ react_localized_default.createElement("span", { className: "derp-hint" }, "供应商报价 · 单价含税") }, /* @__PURE__ */ react_localized_default.createElement("fieldset", { className: "derp-action-scope", disabled: locked }, /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-filterbar" }, /* @__PURE__ */ react_localized_default.createElement(Button, { primary: true, disabled: !form.supplierId, onClick: () => setPicker(true) }, "批量选择采购商品"), !form.supplierId && /* @__PURE__ */ react_localized_default.createElement("span", null, "请先选择供应商")), /* @__PURE__ */ react_localized_default.createElement(Table, { label: "采购商品编辑", rows: items.map((i, index) => ({ ...i, id: `line-${index}`, index })), columns: [{ key: "sku", label: "采购产品", render: (i) => {
    const p = products.find((p2) => p2.sku === i.sku) || { sku: i.sku };
    return /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-purchase-products" }, /* @__PURE__ */ react_localized_default.createElement("div", null, /* @__PURE__ */ react_localized_default.createElement(Thumbnail, { product: p }), /* @__PURE__ */ react_localized_default.createElement("span", null, p.name || i.sku, /* @__PURE__ */ react_localized_default.createElement("small", null, i.sku))));
  } }, { key: "msku", label: "MSKU", render: (i) => form.storeId ? (business.pairs || []).find((p) => p.storeId === form.storeId && (p.sku === i.sku || p.productId === products.find((x) => x.sku === i.sku)?.id))?.sellerSku || "—" : "—" }, { key: "unit", label: "单位", render: (i) => products.find((p) => p.sku === i.sku)?.unit || "—" }, { key: "quantity", label: "采购数量", render: (i) => /* @__PURE__ */ react_localized_default.createElement(Input, { label: `采购数量 ${i.index + 1}`, required: true, type: "number", min: "0.001", step: "any", value: i.quantity, onChange: (v) => line(i.index, "quantity", number(v)) }) }, { key: "price", label: "含税单价", render: (i) => /* @__PURE__ */ react_localized_default.createElement(Input, { label: `含税单价 ${i.index + 1}`, required: true, type: "number", min: "0", step: "0.01", value: i.price, onChange: (v) => line(i.index, "price", number(v)) }) }, { key: "amount", label: "商品金额", render: (i) => money(Math.round(Number(i.quantity) * Number(i.price) * 100) / 100, form.currency) }, { key: "carton", label: "单箱数量", render: (i) => products.find((p) => p.sku === i.sku)?.cartonQuantity ?? "—" }, { key: "action", label: "操作", render: (i) => /* @__PURE__ */ react_localized_default.createElement(Button, { danger: true, onClick: () => update("items", items.filter((_, n) => n !== i.index)) }, "移除采购商品") }] })), locked && /* @__PURE__ */ react_localized_default.createElement("p", { className: "derp-hint" }, "已有到货、付款或关联作业，商品行及供应商、仓库保留原值。")), /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-purchase-summary" }, /* @__PURE__ */ react_localized_default.createElement(Card, { title: "费用与备注" }, /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-form" }, /* @__PURE__ */ react_localized_default.createElement(Input, { label: "运费", type: "number", min: "0", step: "0.01", value: form.freight, onChange: (v) => update("freight", number(v)) }), /* @__PURE__ */ react_localized_default.createElement(Input, { label: "优惠金额", type: "number", min: "0", step: "0.01", value: form.discount, onChange: (v) => update("discount", number(v)) }), /* @__PURE__ */ react_localized_default.createElement(Input, { label: "额外税费", type: "number", min: "0", step: "0.01", value: form.tax, onChange: (v) => update("tax", number(v)) }), /* @__PURE__ */ react_localized_default.createElement(Field, { label: "采购备注", wide: true }, /* @__PURE__ */ react_localized_default.createElement("textarea", { "aria-label": "采购备注", rows: "5", value: form.note || "", onChange: (e) => update("note", e.target.value) })), /* @__PURE__ */ react_localized_default.createElement("label", { className: "derp-purchase-check" }, /* @__PURE__ */ react_localized_default.createElement("input", { type: "checkbox", "aria-label": "标记为加急采购", checked: !!form.urgent, onChange: (e) => update("urgent", e.target.checked) }), "标记为加急采购"))), /* @__PURE__ */ react_localized_default.createElement(Card, { title: "金额汇总" }, /* @__PURE__ */ react_localized_default.createElement("dl", { className: "derp-purchase-totals" }, /* @__PURE__ */ react_localized_default.createElement("div", null, /* @__PURE__ */ react_localized_default.createElement("dt", null, "采购数量"), /* @__PURE__ */ react_localized_default.createElement("dd", null, purchaseQuantity(form))), /* @__PURE__ */ react_localized_default.createElement("div", null, /* @__PURE__ */ react_localized_default.createElement("dt", null, "商品金额"), /* @__PURE__ */ react_localized_default.createElement("dd", null, money(purchaseSubtotal(form), form.currency))), /* @__PURE__ */ react_localized_default.createElement("div", null, /* @__PURE__ */ react_localized_default.createElement("dt", null, "采购运费"), /* @__PURE__ */ react_localized_default.createElement("dd", null, money(form.freight || 0, form.currency))), /* @__PURE__ */ react_localized_default.createElement("div", null, /* @__PURE__ */ react_localized_default.createElement("dt", null, "额外税费"), /* @__PURE__ */ react_localized_default.createElement("dd", null, money(form.tax || 0, form.currency))), /* @__PURE__ */ react_localized_default.createElement("div", null, /* @__PURE__ */ react_localized_default.createElement("dt", null, "优惠金额"), /* @__PURE__ */ react_localized_default.createElement("dd", null, "− ", money(form.discount || 0, form.currency))), /* @__PURE__ */ react_localized_default.createElement("div", { className: "total" }, /* @__PURE__ */ react_localized_default.createElement("dt", null, "采购总额"), /* @__PURE__ */ react_localized_default.createElement("dd", null, money(purchaseTotal(form), form.currency)))))), /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-toolbar" }, /* @__PURE__ */ react_localized_default.createElement(Button, { primary: true, type: "submit" }, purchase ? "保存采购单修改" : "生成采购单"))), picker && !locked && /* @__PURE__ */ react_localized_default.createElement(PurchasePicker, { ...{ business, items }, supplierId: form.supplierId, onAdd: (next) => update("items", next), onClose: () => setPicker(false) }));
}

// src/client/PurchaseDetail.jsx
function PurchaseDetail({ route, entity, business, draft, setDraft, mutate, go }) {
  const purchase = (business.purchases || []).find((p) => p.id === entity), [action, setAction] = (0, react_localized_exports.useState)(null), [print, setPrint] = (0, react_localized_exports.useState)(false), lookup = (list, id) => (list || []).find((p) => p.id === id)?.name || "—";
  if (!purchase) return /* @__PURE__ */ react_localized_default.createElement(Empty, { action: /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => go("purchases") }, "返回采购单列表") }, "未找到采购单");
  const qty = purchaseQuantity(purchase), arrived = Number(purchase.arrived || 0), paid = Number(purchase.paid || 0), stage = purchase.status, set = (k, v) => setDraft({ ...draft, [k]: v });
  return /* @__PURE__ */ react_localized_default.createElement(react_localized_default.Fragment, null, /* @__PURE__ */ react_localized_default.createElement(Card, { title: purchase.number || purchase.id, sourceTitle: true, actions: /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => go("purchases") }, "返回采购单列表") }, /* @__PURE__ */ react_localized_default.createElement(Tabs, { active: route, items: [["purchase-detail", "采购明细"], ["purchase-receipt", "到货登记"], ["purchase-payment", "付款记录"]], onChange: (r) => go(r, purchase.id) }), /* @__PURE__ */ react_localized_default.createElement(Kpis, { items: [["采购量", qty], ["已到货量", arrived], ["待到货量", Math.max(0, qty - arrived)], ["采购总额", money(purchaseTotal(purchase), purchase.currency)], ["已付款", money(paid, purchase.currency)]] }), /* @__PURE__ */ react_localized_default.createElement(Details, { rows: [["供应商", lookup(business.suppliers, purchase.supplierId)], ["采购仓库", lookup(business.warehouses, purchase.warehouseId)], ["采购员", purchase.buyer], ["所属店铺", purchase.storeId], ["状态", stage], ["结算方式", purchase.settlement], ["预计到货", purchase.expected], ["加急", purchase.urgent ? "是" : "否"], ["备注", purchase.note]] }), route === "purchase-detail" && /* @__PURE__ */ react_localized_default.createElement(react_localized_default.Fragment, null, /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-toolbar" }, stage === "待提交" && /* @__PURE__ */ react_localized_default.createElement(Button, { primary: true, onClick: () => setAction("submit") }, "提交采购单"), stage === "待下单" && /* @__PURE__ */ react_localized_default.createElement(Button, { primary: true, onClick: () => setAction("place") }, "下单采购单"), stage === "待到货" && /* @__PURE__ */ react_localized_default.createElement(react_localized_default.Fragment, null, /* @__PURE__ */ react_localized_default.createElement(Button, { primary: true, onClick: () => setAction("receive") }, "标记已收货"), /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => go("purchase-receipt", purchase.id) }, "登记到货")), ["待提交", "待下单", "待到货"].includes(stage) && /* @__PURE__ */ react_localized_default.createElement(react_localized_default.Fragment, null, /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => go("purchase-new", purchase.id) }, "编辑采购单")), ["待提交", "待下单", "待到货", "已完成"].includes(stage) && /* @__PURE__ */ react_localized_default.createElement(Button, { danger: true, onClick: () => setAction("void") }, "作废采购单"), stage !== "已作废" && /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => go("purchase-payment", purchase.id) }, "登记付款"), /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => setPrint(true) }, "打印采购单"), /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => go("supplier-detail", purchase.supplierId) }, "供应商详情")), /* @__PURE__ */ react_localized_default.createElement(Table, { label: "采购产品明细", rows: purchase.items || [], columns: [{ key: "sku", label: "SKU" }, { key: "name", label: "产品名称", render: (i) => (business.products || []).find((p) => p.sku === i.sku)?.name || "—" }, { key: "quantity", label: "采购量" }, { key: "price", label: "含税单价", render: (i) => money(i.price, purchase.currency) }, { key: "total", label: "小计", render: (i) => money(i.quantity * i.price, purchase.currency) }] }), /* @__PURE__ */ react_localized_default.createElement(Card, { title: "操作记录" }, /* @__PURE__ */ react_localized_default.createElement(Table, { label: "采购操作记录", rows: purchase.actions || [], columns: [{ key: "action", label: "操作", render: (r) => ({ submit: "提交", place: "下单", receive: "已收货", void: "作废", urgent: "加急" })[r.action] || r.action }, { key: "from", label: "原状态" }, { key: "to", label: "新状态" }, { key: "time", label: "时间" }, { key: "operator", label: "操作人" }] }))), route === "purchase-receipt" && /* @__PURE__ */ react_localized_default.createElement(react_localized_default.Fragment, null, /* @__PURE__ */ react_localized_default.createElement("p", { className: "derp-hint" }, "只允许已下单的待到货采购单登记收货；登记只记录实收量，库存由入库单确认后增加。"), /* @__PURE__ */ react_localized_default.createElement("form", { className: "derp-form", onSubmit: async (e) => {
    e.preventDefault();
    if (await mutate({ type: "receivePurchase", id: purchase.id, quantity: Number(draft.quantity) })) setDraft({});
  } }, /* @__PURE__ */ react_localized_default.createElement(Input, { label: "本次到货数量", required: true, type: "number", min: "0.001", step: "any", max: Math.max(0, qty - arrived), disabled: stage !== "待到货", value: draft.quantity, onChange: (v) => set("quantity", v) }), /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-form-footer" }, /* @__PURE__ */ react_localized_default.createElement(Button, { primary: true, type: "submit", disabled: stage !== "待到货" || arrived >= qty }, "确认到货登记"), /* @__PURE__ */ react_localized_default.createElement(Button, { disabled: !arrived || stage === "已作废", onClick: () => go({ module: "warehouse", route: "inbound", scope: "local", entity: { purchaseId: purchase.id } }) }, "创建关联入库单"))), /* @__PURE__ */ react_localized_default.createElement(Table, { label: "到货记录", rows: purchase.receipts || [], columns: [{ key: "quantity", label: "到货量" }, { key: "time", label: "登记时间" }, { key: "operator", label: "登记人" }] })), route === "purchase-payment" && /* @__PURE__ */ react_localized_default.createElement(react_localized_default.Fragment, null, /* @__PURE__ */ react_localized_default.createElement("form", { className: "derp-form", onSubmit: async (e) => {
    e.preventDefault();
    if (await mutate({ type: "payPurchase", id: purchase.id, amount: Number(draft.amount) })) setDraft({});
  } }, /* @__PURE__ */ react_localized_default.createElement(Input, { label: "本次付款金额", required: true, type: "number", min: "0.01", step: "0.01", max: Math.max(0, purchaseTotal(purchase) - paid), value: draft.amount, disabled: stage === "已作废", onChange: (v) => set("amount", v) }), /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-form-footer" }, /* @__PURE__ */ react_localized_default.createElement(Button, { primary: true, type: "submit", disabled: stage === "已作废" || paid >= purchaseTotal(purchase) }, "保存付款记录"))), /* @__PURE__ */ react_localized_default.createElement(Table, { label: "付款记录", rows: purchase.payments || [], columns: [{ key: "amount", label: "付款金额", render: (p) => money(p.amount, purchase.currency) }, { key: "time", label: "付款时间" }, { key: "operator", label: "登记人" }] }))), action && /* @__PURE__ */ react_localized_default.createElement(PurchaseActionDialog, { action, purchases: [purchase], mutate, onClose: () => setAction(null) }), " ", print && /* @__PURE__ */ react_localized_default.createElement(PurchasePrint, { purchases: [purchase], business, onClose: () => setPrint(false) }));
}

// src/client/Procurement.jsx
function ProcurementPage({ route, entity, business, mutate, go, draft, setDraft, cache }) {
  const suppliers = business.suppliers || [], purchases = business.purchases || [], products = business.products || [], warehouses = business.warehouses || [], set = (k, v) => setDraft({ ...draft, [k]: v });
  const purchase = purchases.find((p) => p.id === entity), supplier = suppliers.find((s) => s.id === entity), lookup = (rows, id) => rows.find((r) => r.id === id)?.name || "—";
  const tableProps = { query: draft.query || "", onQuery: (v) => set("query", v), page: draft.page || 1, onPage: (v) => set("page", v) };
  if (route === "suppliers") return /* @__PURE__ */ react_localized_default.createElement(MasterList, { collection: "suppliers", ...{ business, draft, setDraft, mutate, go } });
  if (["supplier-new", "supplier-edit", "supplier-detail"].includes(route)) {
    if (route !== "supplier-new" && !supplier) return /* @__PURE__ */ react_localized_default.createElement(Empty, { action: /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => go("suppliers") }, "返回供应商列表") }, "未找到供应商");
    if (route === "supplier-detail") return /* @__PURE__ */ react_localized_default.createElement(react_localized_default.Fragment, null, /* @__PURE__ */ react_localized_default.createElement(Card, { title: "供应商详情", actions: /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-toolbar" }, /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => go("suppliers") }, "返回列表"), /* @__PURE__ */ react_localized_default.createElement(Button, { primary: true, onClick: () => go("supplier-edit", supplier.id) }, "编辑资料"), /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: async () => {
      await mutate({ type: "upsert", collection: "suppliers", record: { ...supplier, status: supplier.status === "启用" ? "停用" : "启用" } });
    } }, supplier.status === "启用" ? "停用" : "启用")) }, /* @__PURE__ */ react_localized_default.createElement(Details, { rows: [["供应商名称", supplier.name], ["代码", supplier.code], ["仓库", supplier.warehouse], ["规模", supplier.scale], ["级别", supplier.level], ["跟进人", supplier.follow], ["联系人", supplier.contact], ["电话", supplier.phone], ["邮箱", supplier.email], ["地址", supplier.address], ["结算方式", supplier.settlement], ["结算描述", supplier.settlementDescription], ["支付方式", supplier.paymentMethod], ["状态", supplier.status], ["备注", supplier.note]] })), /* @__PURE__ */ react_localized_default.createElement(Card, { title: "采购记录" }, /* @__PURE__ */ react_localized_default.createElement(Table, { label: "供应商采购记录", rows: purchases.filter((p) => p.supplierId === supplier.id), columns: [{ key: "number", label: "采购单号", render: (p) => /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => go("purchase-detail", p.id) }, p.number || p.id) }, { key: "status", label: "采购状态" }, { key: "total", label: "采购金额", render: (p) => money(purchaseTotal(p), p.currency) }, { key: "createdAt", label: "创建时间" }] })));
    const form = draft.form || supplier || { name: "", status: "启用", settlement: "现结" }, update = (k, v) => set("form", { ...form, [k]: v });
    return /* @__PURE__ */ react_localized_default.createElement(Card, { title: supplier ? "编辑供应商" : "新增供应商", actions: /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => go("suppliers") }, "返回供应商列表") }, /* @__PURE__ */ react_localized_default.createElement("form", { className: "derp-form", onSubmit: async (e) => {
      e.preventDefault();
      const saved = { ...form, id: supplier?.id || uid("SUP"), createdAt: supplier?.createdAt || (/* @__PURE__ */ new Date()).toISOString() };
      if (!await mutate({ type: "upsert", collection: "suppliers", record: saved })) return;
      setDraft({});
      go("supplier-detail", saved.id);
    } }, [["name", "供应商名称", true], ["code", "供应商代码"], ["warehouse", "供应商仓库"], ["contact", "联系人"], ["phone", "联系电话"], ["email", "邮箱"], ["address", "地址"], ["scale", "规模"], ["level", "级别"], ["follow", "跟进人"], ["settlement", "结算方式"], ["settlementDescription", "结算描述"], ["paymentMethod", "支付方式"], ["bank", "开户银行"], ["account", "银行账号"], ["accountName", "账户名称"]].map(([k, l, required]) => /* @__PURE__ */ react_localized_default.createElement(Input, { key: k, label: l, required, value: form[k], onChange: (v) => update(k, v) })), /* @__PURE__ */ react_localized_default.createElement(Select, { label: "供应商状态", value: form.status, options: ["启用", "停用"], onChange: (v) => update("status", v) }), /* @__PURE__ */ react_localized_default.createElement(Field, { label: "备注", wide: true }, /* @__PURE__ */ react_localized_default.createElement("textarea", { value: form.note || "", onChange: (e) => update("note", e.target.value) })), /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-form-footer" }, /* @__PURE__ */ react_localized_default.createElement(Button, { primary: true, type: "submit" }, "保存供应商"), /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => setDraft({}) }, "撤销未保存修改"))));
  }
  if (route === "purchases") return /* @__PURE__ */ react_localized_default.createElement(PurchaseList, { ...{ entity, business, cache, draft, setDraft, mutate, go } });
  if (route === "purchase-new") return /* @__PURE__ */ react_localized_default.createElement(PurchaseEditor, { ...{ entity, business, cache, draft, setDraft, mutate, go } });
  if (["purchase-detail", "purchase-receipt", "purchase-payment"].includes(route)) return /* @__PURE__ */ react_localized_default.createElement(PurchaseDetail, { ...{ route, entity, business, draft, setDraft, mutate, go } });
  return /* @__PURE__ */ react_localized_default.createElement(Empty, null, "页面未找到");
}

// src/client/ReferenceTools.jsx
var exportRows = (rows, name) => {
  const keys = [...new Set(rows.flatMap((r) => Object.keys(r).filter((k) => r[k] == null || typeof r[k] !== "object")))];
  download(csvText([keys, ...rows.map((r) => keys.map((k) => r[k]))]), name);
};
var esc2 = (v) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]);
function printable(title, rows) {
  const keys = [...new Set(rows.flatMap((r) => Object.keys(r)))];
  return `<!doctype html><html lang="zh-CN"><meta charset="utf-8"><title>${esc2(title)}</title><style>body{font-family:sans-serif;color:#142741;margin:24px}table{width:100%;border-collapse:collapse}th,td{border:1px solid #ccd5e5;padding:8px;text-align:left;overflow-wrap:anywhere}@media print{button{display:none}}</style><h1>${esc2(title)}</h1><button onclick="window.print()">打印</button><table><tr>${keys.map((k) => `<th>${esc2(k)}</th>`).join("")}</tr>${rows.map((r) => `<tr>${keys.map((k) => `<td>${esc2(typeof r[k] === "object" ? JSON.stringify(r[k]) : r[k])}</td>`).join("")}</tr>`).join("")}</table></html>`;
}
function PrintReport({ title, rows, onClose }) {
  const [error, setError] = (0, react_localized_exports.useState)("");
  return /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-product-overlay" }, /* @__PURE__ */ react_localized_default.createElement("section", { className: "derp-card derp-product-dialog", role: "dialog", "aria-modal": "true", "aria-label": title }, /* @__PURE__ */ react_localized_default.createElement("h2", null, title), /* @__PURE__ */ react_localized_default.createElement("p", null, rows.length, " 条已保存记录"), error && /* @__PURE__ */ react_localized_default.createElement(ErrorBox, { error: { message: error }, onClose: () => setError("") }), /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-toolbar" }, /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: onClose }, "关闭"), /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => download(printable(title, rows), title + ".html", "text/html;charset=utf-8") }, "下载打印文件"), /* @__PURE__ */ react_localized_default.createElement(Button, { primary: true, onClick: () => {
    const popup = window.open("about:blank", "_blank", "width=1100,height=750");
    if (!popup) {
      setError("打印窗口被阻止，请下载打印文件");
      return;
    }
    popup.document.open();
    popup.document.write(printable(title, rows));
    popup.document.close();
    popup.focus();
    popup.print();
  } }, "打开打印窗口")), /* @__PURE__ */ react_localized_default.createElement(Table, { label: "打印记录", rows: rows.map((r, i) => ({ ...r, id: String(i) })), columns: Object.keys(rows[0] || {}).slice(0, 5).map((k) => ({ key: k, label: k })) })));
}
function StockImport({ business, scope, mutate, onClose }) {
  const [text, setText] = (0, react_localized_exports.useState)(""), [preview, setPreview] = (0, react_localized_exports.useState)(null), [error, setError] = (0, react_localized_exports.useState)(""), [busy, setBusy] = (0, react_localized_exports.useState)(false), fields = ["warehouseId", "sku", "quantity", "locked", "locationId", "storeId", "batch", "receivedAt", "defective", "pendingQuality"];
  const parse = () => {
    try {
      const rows = parseDelimited(text);
      if (rows.length < 2 || rows.length > 1001) throw Error("导入需要1至1000条库存");
      const keys = rows[0].map((k) => k.trim());
      if (keys.some((k) => !fields.includes(k)) || new Set(keys).size !== keys.length || ["warehouseId", "sku", "quantity"].some((k) => !keys.includes(k))) throw Error("请使用库存导入模板");
      const records = rows.slice(1).map((c) => {
        if (c.length !== keys.length) throw Error("字段数量不一致");
        const r = Object.fromEntries(keys.map((k, i) => [k, c[i].trim()])), w = (business.warehouses || []).find((w2) => w2.id === r.warehouseId);
        if (!w || scope === "overseas" !== (w.scope === "overseas" || ["海外仓", "overseas"].includes(w.type))) throw Error("仓库不属于当前范围");
        if (!(business.products || []).some((p) => p.sku === r.sku)) throw Error("本地SKU不存在");
        for (const k of ["quantity", "locked", "defective", "pendingQuality"]) {
          if (k === "quantity" && !r[k]) throw Error("库存数量不能为空");
          r[k] = Number(r[k] || 0);
          if (!Number.isFinite(r[k]) || r[k] < 0) throw Error("库存数量需为非负数");
        }
        return r;
      });
      setPreview(records);
      setError("");
    } catch (e) {
      setError(e.message);
      setPreview(null);
    }
  };
  return /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-product-overlay" }, /* @__PURE__ */ react_localized_default.createElement("section", { className: "derp-card derp-product-dialog", role: "dialog", "aria-label": "导入库存", "aria-modal": "true" }, /* @__PURE__ */ react_localized_default.createElement("h2", null, "导入库存"), /* @__PURE__ */ react_localized_default.createElement("p", { className: "derp-hint" }, "当前", scope === "overseas" ? "海外实体仓快照会生成差异流水" : "本地库存仅支持无流水的期初导入，后续请用入库或盘点", "。全部校验后一次保存。"), /* @__PURE__ */ react_localized_default.createElement("fieldset", { disabled: busy, className: "derp-action-scope" }, /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-toolbar" }, /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => download(csvText([fields]), "库存导入模板.csv") }, "下载库存模板"), /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: onClose }, "关闭")), /* @__PURE__ */ react_localized_default.createElement(Field, { label: "选择库存文件" }, /* @__PURE__ */ react_localized_default.createElement("input", { "aria-label": "选择库存文件", type: "file", accept: ".csv,.tsv", onChange: async (e) => {
    const f = e.target.files?.[0];
    if (!f) return;
    if (f.size > 4e6) {
      setError("文件不能超过4MB");
      return;
    }
    setText(await f.text());
    setPreview(null);
  } })), /* @__PURE__ */ react_localized_default.createElement(Field, { label: "库存导入内容" }, /* @__PURE__ */ react_localized_default.createElement("textarea", { "aria-label": "库存导入内容", rows: "7", value: text, onChange: (e) => {
    setText(e.target.value);
    setPreview(null);
  } })), error && /* @__PURE__ */ react_localized_default.createElement(ErrorBox, { error: { message: error }, onClose: () => setError("") }), /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-toolbar" }, /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: parse }, "校验库存导入"), /* @__PURE__ */ react_localized_default.createElement(Button, { primary: true, disabled: !preview, onClick: async () => {
    setBusy(true);
    try {
      if (await mutate({ type: "stockImport", records: preview }, { throwOnError: true })) onClose();
      else setError("库存未保存，请核对页面错误");
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  } }, "确认导入库存"))), preview && /* @__PURE__ */ react_localized_default.createElement(Table, { label: "库存导入预览", rows: preview.map((r, i) => ({ ...r, id: `preview-${i}` })), columns: ["warehouseId", "sku", "quantity"].map((k) => ({ key: k, label: k })) })));
}
var Check = ({ label, checked, onChange }) => /* @__PURE__ */ react_localized_default.createElement("label", { className: "derp-reference-check" }, /* @__PURE__ */ react_localized_default.createElement("input", { type: "checkbox", "aria-label": label, checked: !!checked, onChange: (e) => onChange(e.target.checked) }), label);
function StockQuality({ records, onClose, mutate }) {
  const [id, setId] = (0, react_localized_exports.useState)(records[0]?.id || ""), [draft, setDraft] = (0, react_localized_exports.useState)(null), [error, setError] = (0, react_localized_exports.useState)(""), row = records.find((r) => r.id === id), form = draft || { defective: row?.defective || 0, pendingQuality: row?.pendingQuality || 0, reason: "" };
  return /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-product-overlay" }, /* @__PURE__ */ react_localized_default.createElement("section", { className: "derp-card derp-product-dialog", role: "dialog", "aria-modal": "true", "aria-label": "库存质检调整" }, /* @__PURE__ */ react_localized_default.createElement("h2", null, "库存质检调整"), /* @__PURE__ */ react_localized_default.createElement("p", null, "库存总量保持，调整次品及待检量并记录流水。"), /* @__PURE__ */ react_localized_default.createElement("form", { className: "derp-form", onSubmit: async (e) => {
    e.preventDefault();
    if (await mutate({ type: "stockQuality", id, defective: Number(form.defective), pendingQuality: Number(form.pendingQuality), reason: form.reason, expectedUpdated: row?.updated })) onClose();
    else setError("质检没有保存，请核对页面错误");
  } }, /* @__PURE__ */ react_localized_default.createElement(Select, { label: "质检库存记录", required: true, value: id, empty: "请选择", options: records.map((r) => ({ value: r.id, label: `${r.sku} / ${r.storeId || "未关联"} / ${r.batch || "未分批"} / ${r.locationId || "无仓位"}` })), onChange: (v) => {
    setId(v);
    setDraft(null);
  } }), /* @__PURE__ */ react_localized_default.createElement(Input, { label: "质检后次品量", required: true, type: "number", min: "0", step: "1", value: form.defective, onChange: (v) => setDraft({ ...form, defective: v }) }), /* @__PURE__ */ react_localized_default.createElement(Input, { label: "质检后待检量", required: true, type: "number", min: "0", step: "1", value: form.pendingQuality, onChange: (v) => setDraft({ ...form, pendingQuality: v }) }), /* @__PURE__ */ react_localized_default.createElement(Input, { label: "质检调整原因", required: true, value: form.reason, onChange: (v) => setDraft({ ...form, reason: v }) }), error && /* @__PURE__ */ react_localized_default.createElement(ErrorBox, { error: { message: error }, onClose: () => setError("") }), /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-form-footer" }, /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: onClose }, "取消"), /* @__PURE__ */ react_localized_default.createElement(Button, { primary: true, disabled: !row, type: "submit" }, "保存质检调整")))));
}

// src/client/InventoryPage.jsx
function InventoryPage({ route, entity, scope = "local", business, cache = {}, draft, setDraft, mutate, go }) {
  const [tool, setTool] = (0, react_localized_exports.useState)(null), warehouses = (business.warehouses || []).filter((w) => isOverseas(w) === (scope === "overseas")), whIds = new Set(warehouses.map((w) => w.id)), products = business.products || [], all = inventoryRows(business, scope, { merge: true }), raw = inventoryRows(business, scope, {}), context = typeof entity === "object" ? entity : { ...route === "sku-detail" ? { sku: entity } : route === "warehouse-detail" ? { warehouseId: entity } : {} }, identifier = context?.sku || context?.warehouseId || (typeof entity === "string" ? entity : ""), set = (k, v) => setDraft({ ...draft, [k]: v, selected: [], page: 1 }), scopedTransits = (business.transits || []).filter((r) => whIds.has(r.warehouseId || r.targetWarehouseId)), form = draft.form || {}, formSet = (k, v) => setDraft({ ...draft, form: { ...form, [k]: v } }), storeOptions = [...new Map([...Object.values(cache.stores || {}).map((s) => [s.id, { value: s.id, label: s.name || s.id }]), ...(business.stocks || []).filter((r) => r.storeId).map((r) => [r.storeId, { value: r.storeId, label: r.storeId }])]).values()];
  const productCell = (r) => /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-reference-product" }, /* @__PURE__ */ react_localized_default.createElement(Thumbnail, { product: products.find((p) => p.sku === r.sku) || r }), /* @__PURE__ */ react_localized_default.createElement("span", null, /* @__PURE__ */ react_localized_default.createElement(Button, { source: true, onClick: () => go("sku-detail", r.sku) }, r.name || products.find((p) => p.sku === r.sku)?.name || r.sku), /* @__PURE__ */ react_localized_default.createElement("small", null, r.sku)));
  const stockColumns = [{ key: "sku", label: "商品 / SKU", render: productCell }, { key: "warehouseName", label: "仓库", render: (r) => /* @__PURE__ */ react_localized_default.createElement(Button, { source: true, onClick: () => go("warehouse-detail", r.warehouseId) }, r.warehouseName) }, { key: "storeId", label: "店铺 / FNSKU", render: (r) => /* @__PURE__ */ react_localized_default.createElement(react_localized_default.Fragment, null, r.stores?.length > 1 ? r.stores.map((v) => v || "未关联店铺").join(" / ") : r.storeId || "未关联店铺", /* @__PURE__ */ react_localized_default.createElement("small", null, r.fnsku || "—")) }, { key: "quantity", label: "总量" }, { key: "available", label: "可用量" }, { key: "locked", label: "锁定量" }, { key: "defective", label: "次品量" }, { key: "pendingQuality", label: "待检量" }, { key: "inTransit", label: "在途", render: (r) => /* @__PURE__ */ react_localized_default.createElement(Button, { disabled: !r.inTransit, onClick: () => go("inventory-transit", { sku: r.sku, warehouseId: r.warehouseId, storeId: r.storeId }) }, r.inTransit) }, { key: "safetyStock", label: "安全库存" }, { key: "warning", label: "预警", render: (r) => /* @__PURE__ */ react_localized_default.createElement(Badge, null, r.warning) }, { key: "receivedAt", label: "入库时间" }, { key: "action", label: "操作", render: (r) => /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => go("sku-detail", r.sku) }, "详情") }];
  const filters = /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-reference-filters" }, /* @__PURE__ */ react_localized_default.createElement("p", { className: "derp-hint" }, "日期按入库日期筛选现有库存，不代表历史时点库存；缺少入库日期 ", raw.filter((r) => !r.receivedAt).length, " 条，选择日期后不计入。合并记录按实际匹配批次汇总。"), /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => setDraft({ ...draft, missingDates: !draft.missingDates, from: "", to: "", selected: [] }) }, draft.missingDates ? "返回全部日期记录" : "查看无入库日期记录"), /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-filterbar" }, /* @__PURE__ */ react_localized_default.createElement(Select, { label: "仓库", value: draft.warehouseId, options: warehouses.map((w) => ({ value: w.id, label: w.name })), onChange: (v) => set("warehouseId", v) }), /* @__PURE__ */ react_localized_default.createElement(Select, { label: "库存店铺", value: draft.storeId, options: storeOptions, onChange: (v) => set("storeId", v) }), /* @__PURE__ */ react_localized_default.createElement(Select, { label: "库存分类", value: draft.category, options: [...new Set(products.map((p) => p.category).filter(Boolean))], onChange: (v) => set("category", v) }), /* @__PURE__ */ react_localized_default.createElement(Select, { label: "库存负责人", value: draft.owner, options: [...new Set(products.map((p) => p.owner).filter(Boolean))], onChange: (v) => set("owner", v) }), /* @__PURE__ */ react_localized_default.createElement(Select, { label: "库存国家", value: draft.country, options: [...new Set(warehouses.map((w) => w.country).filter(Boolean))], onChange: (v) => set("country", v) }), /* @__PURE__ */ react_localized_default.createElement(Select, { label: "仓库类型", value: draft.warehouseType, options: scope === "overseas" ? ["海外仓"] : ["本地仓"], onChange: (v) => set("warehouseType", v) }), /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => setDraft({ ...draft, more: !draft.more }) }, "更多筛选"), /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => setDraft({}) }, "重置")), /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-filterbar" }, /* @__PURE__ */ react_localized_default.createElement(Input, { label: "库存开始日期", type: "date", value: draft.from, max: draft.to, onChange: (v) => set("from", v) }), /* @__PURE__ */ react_localized_default.createElement(Input, { label: "库存结束日期", type: "date", value: draft.to, min: draft.from, onChange: (v) => set("to", v) }), /* @__PURE__ */ react_localized_default.createElement(Select, { label: "库存搜索字段", value: draft.queryField, empty: "综合搜索", options: [{ value: "sku", label: "SKU" }, { value: "name", label: "商品名称" }, { value: "batch", label: "批次" }], onChange: (v) => set("queryField", v) }), /* @__PURE__ */ react_localized_default.createElement(Input, { label: "搜索库存", placeholder: "名称 / SKU / 批次", value: draft.query, onChange: (v) => set("query", v) }), draft.more && /* @__PURE__ */ react_localized_default.createElement(react_localized_default.Fragment, null, /* @__PURE__ */ react_localized_default.createElement(Select, { label: "库存属性", value: draft.attribute, options: [...new Set(products.map((p) => p.attribute).filter(Boolean))], onChange: (v) => set("attribute", v) }), /* @__PURE__ */ react_localized_default.createElement(Select, { label: "库存预警状态", value: draft.warning, options: ["正常", "低库存", "缺货", "未启用"], onChange: (v) => set("warning", v) }))));
  const toReport = (rows) => rows.map((r) => ({ SKU: r.sku, 商品: r.name, 仓库: r.warehouseName, 店铺: r.storeId, 总量: r.quantity, 可用: r.available, 锁定: r.locked, 次品: r.defective, 待检: r.pendingQuality, 在途: r.inTransit, 批次: r.batches?.join("|") || r.batch, 预警: r.warning }));
  const kpis = (rows, transit) => {
    const s = inventorySummary(rows);
    return /* @__PURE__ */ react_localized_default.createElement(Kpis, { items: [["在库总量", rows.length ? fmt(s.quantity) : null], ["可用库存", rows.length ? fmt(s.available) : null], ["锁定库存", rows.length ? fmt(s.locked) : null], ["在途数量", fmt(transit)], ["库存SKU数", s.skus], ["低库存提醒", s.warnings]] });
  };
  if (route === "inventory-overview" || route === "inventory") {
    const data = inventoryRows(business, scope, { merge: draft.merge !== false, mode: draft.mode }), filtered = filterInventory(data, draft), transit = transitQuantity(scopedTransits, { warehouseId: draft.warehouseId, storeId: draft.storeId }), low = filterInventory(all, draft).filter((r) => ["缺货", "低库存"].includes(r.warning)), distribution = warehouses.filter((w) => !draft.warehouseId || w.id === draft.warehouseId).map((w) => ({ w, rows: filterInventory(all, { ...draft, warehouseId: w.id }) }));
    return /* @__PURE__ */ react_localized_default.createElement(react_localized_default.Fragment, null, filters, kpis(filtered, transit), route === "inventory-overview" ? /* @__PURE__ */ react_localized_default.createElement(react_localized_default.Fragment, null, /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-reference-grid" }, /* @__PURE__ */ react_localized_default.createElement(Card, { title: "仓库库存分布", actions: /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => go("inventory") }, "查看库存明细") }, distribution.map(({ w, rows }) => {
      const s = inventorySummary(rows);
      return /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-reference-bar", key: w.id }, /* @__PURE__ */ react_localized_default.createElement(Button, { source: true, onClick: () => go("warehouse-detail", w.id) }, w.name), /* @__PURE__ */ react_localized_default.createElement("span", null, "总量 ", s.quantity, " · 可用 ", s.available, " · 锁定 ", s.locked), /* @__PURE__ */ react_localized_default.createElement("i", null, /* @__PURE__ */ react_localized_default.createElement("b", { style: { width: s.quantity ? Math.min(100, s.available / s.quantity * 100) + "%" : "0%" } })));
    }), !distribution.length && /* @__PURE__ */ react_localized_default.createElement(Empty, null)), /* @__PURE__ */ react_localized_default.createElement(Card, { title: "需要关注" }, /* @__PURE__ */ react_localized_default.createElement("p", null, "低库存对象 ", low.length, " 个"), /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => go("inventory-alerts") }, "预警设置"), /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => go("inventory-transit") }, "查看在途明细"), /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => {
      go("inventory");
    } }, "查看完整库存"))), /* @__PURE__ */ react_localized_default.createElement(Card, { title: "补货提醒" }, /* @__PURE__ */ react_localized_default.createElement(Table, { label: "补货提醒", rows: low, columns: stockColumns.filter((c) => ["sku", "warehouseName", "storeId", "available", "inTransit", "safetyStock", "warning", "action"].includes(c.key)) })), /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => exportRows(toReport(filtered), "库存报表.csv") }, "导出报表")) : /* @__PURE__ */ react_localized_default.createElement(Card, { title: "库存明细", actions: /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-toolbar" }, /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => setTool("import") }, "导入库存"), /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => setTool("print") }, "生成报表"), /* @__PURE__ */ react_localized_default.createElement(Button, { primary: true, onClick: () => go("inventory-alerts") }, "设置安全库存"), /* @__PURE__ */ react_localized_default.createElement(Button, { disabled: !filtered.length, onClick: () => setTool("quality") }, "库存质检调整"), /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => exportRows(toReport(filtered), "库存明细.csv") }, "导出 CSV")) }, /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-toolbar" }, /* @__PURE__ */ react_localized_default.createElement(Button, { primary: draft.mode !== "sku", onClick: () => set("mode", "warehouse") }, "仓库库存"), /* @__PURE__ */ react_localized_default.createElement(Button, { primary: draft.mode === "sku", onClick: () => set("mode", "sku") }, "SKU库存"), /* @__PURE__ */ react_localized_default.createElement(Check, { label: "同仓相同SKU合并显示", checked: draft.merge !== false, onChange: (v) => set("merge", v) }), /* @__PURE__ */ react_localized_default.createElement(Check, { label: "隐藏零库存", checked: draft.hideZero, onChange: (v) => set("hideZero", v) })), /* @__PURE__ */ react_localized_default.createElement(Table, { label: "库存明细", rows: filtered, columns: draft.mode === "sku" ? [stockColumns[0], { key: "warehouses", label: "仓库数量", render: (r) => r.warehouses.length }, ...stockColumns.filter((c) => !["sku", "warehouseName", "storeId"].includes(c.key))] : stockColumns, selection: draft.selected || [], onSelection: (selected) => setDraft({ ...draft, selected }), page: draft.page || 1, onPage: (page) => setDraft({ ...draft, page }) }), scope === "overseas" && /* @__PURE__ */ react_localized_default.createElement(SnapshotEditor, { ...{ business, draft, setDraft, mutate, warehouses, products } })), tool === "quality" && /* @__PURE__ */ react_localized_default.createElement(StockQuality, { records: (business.stocks || []).filter((r) => filtered.some((v) => v.sourceIds.includes(r.id))), mutate, onClose: () => setTool(null) }), " ", tool === "import" && /* @__PURE__ */ react_localized_default.createElement(StockImport, { business, scope, mutate, onClose: () => setTool(null) }), " ", tool === "print" && /* @__PURE__ */ react_localized_default.createElement(PrintReport, { title: "库存报表", rows: toReport(filtered.filter((r) => !(draft.selected || []).length || (draft.selected || []).includes(r.id))), onClose: () => setTool(null) }));
  }
  if (route === "sku-detail" || route === "warehouse-detail") {
    const rows = all.filter((r) => route === "sku-detail" ? r.sku === identifier : r.warehouseId === identifier), batches = raw.filter((r) => route === "sku-detail" ? r.sku === identifier : r.warehouseId === identifier), p = products.find((p2) => p2.sku === identifier), w = warehouses.find((w2) => w2.id === identifier);
    if (route === "sku-detail" && !p || route === "warehouse-detail" && !w) return /* @__PURE__ */ react_localized_default.createElement(Empty, { action: /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => go("inventory") }, "返回库存明细") }, "未找到此范围的库存对象");
    const tabs = route === "sku-detail" ? [["distribution", "库存分布"], ["batches", "批次明细"], ["product", "商品信息"]] : [["distribution", "库存分布"], ["batches", "批次明细"]];
    return /* @__PURE__ */ react_localized_default.createElement(react_localized_default.Fragment, null, /* @__PURE__ */ react_localized_default.createElement(Card, { title: route === "sku-detail" ? `${p.name} · SKU库存详情` : `${w.name} · 仓库库存详情`, sourceTitle: true, actions: /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => go("inventory") }, "返回库存明细") }, /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-toolbar" }, /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => go("inventory-ledger", context) }, "库存流水"), /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => go("inventory-transit", context) }, "在途明细"), /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => go("inventory-alerts", context) }, "安全库存设置"), p && /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => go({ module: "products", route: "product-detail", entity: p.id }) }, "产品档案")), kpis(rows, transitQuantity(scopedTransits, context)), /* @__PURE__ */ react_localized_default.createElement(Tabs, { active: draft.tab || "distribution", items: tabs, onChange: (v) => setDraft({ ...draft, tab: v }) }), draft.tab === "product" ? /* @__PURE__ */ react_localized_default.createElement(Details, { rows: [["SKU", p?.sku], ["商品名称", p?.name], ["分类", p?.category], ["品牌", (business.brands || []).find((b) => b.id === p?.brandId)?.name], ["负责人", p?.owner], ["库存属性", p?.attribute], ["型号", p?.model], ["材质", p?.material], ["条码", p?.barcode]] }) : /* @__PURE__ */ react_localized_default.createElement(Table, { label: draft.tab === "batches" ? "SKU批次明细" : "仓库与店铺库存", rows: draft.tab === "batches" ? batches : rows, columns: draft.tab === "batches" ? [...stockColumns.slice(0, 3), { key: "batch", label: "批次" }, { key: "locationId", label: "仓位" }, ...stockColumns.slice(3)] : stockColumns })));
  }
  if (route === "inventory-ledger") {
    const ledger = (business.ledger || []).filter((r) => whIds.has(r.warehouseId) && (!context?.sku || r.sku === context.sku) && (!context?.warehouseId || r.warehouseId === context.warehouseId) && (!draft.warehouseId || r.warehouseId === draft.warehouseId) && (!draft.kind || r.kind === draft.kind) && (!draft.from || String(r.time || "").slice(0, 10) >= draft.from) && (!draft.to || String(r.time || "").slice(0, 10) <= draft.to) && (!draft.query || [r.sku, r.movementId, r.reason].some((v) => String(v || "").toLowerCase().includes(draft.query.toLowerCase()))));
    return /* @__PURE__ */ react_localized_default.createElement(Card, { title: "库存流水", actions: /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => exportRows(ledger, "库存流水.csv") }, "导出流水") }, /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-toolbar" }, /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => go("inventory") }, "返回库存明细")), /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-filterbar" }, /* @__PURE__ */ react_localized_default.createElement(Select, { label: "流水仓库", value: draft.warehouseId, options: warehouses.map((w) => ({ value: w.id, label: w.name })), onChange: (v) => set("warehouseId", v) }), /* @__PURE__ */ react_localized_default.createElement(Select, { label: "流水业务类型", value: draft.kind, options: ["inbound", "outbound", "stocktake", "snapshot", "quality"], onChange: (v) => set("kind", v) }), /* @__PURE__ */ react_localized_default.createElement(Input, { label: "流水开始日期", type: "date", value: draft.from, onChange: (v) => set("from", v) }), /* @__PURE__ */ react_localized_default.createElement(Input, { label: "流水结束日期", type: "date", value: draft.to, onChange: (v) => set("to", v) }), /* @__PURE__ */ react_localized_default.createElement(Input, { label: "搜索库存流水", value: draft.query, onChange: (v) => set("query", v) })), /* @__PURE__ */ react_localized_default.createElement(LedgerTable, { ...{ rows: ledger, go, scope, business } }));
  }
  if (route === "inventory-alerts") {
    const reminders = (business.reminders || []).filter((r) => whIds.has(r.warehouseId)), f = draft.form || { sku: context?.sku || "", warehouseId: context?.warehouseId || "", storeId: context?.storeId || "", safetyStock: 0, enabled: true, reviewDays: 7, notify: true }, update = (k, v) => setDraft({ ...draft, form: { ...f, [k]: v } }), current = all.find((r) => r.sku === f.sku && r.warehouseId === f.warehouseId && r.storeId === (f.storeId || ""));
    return /* @__PURE__ */ react_localized_default.createElement(Card, { title: "库存预警设置", actions: /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => go("inventory") }, "返回库存明细") }, /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-reference-grid" }, /* @__PURE__ */ react_localized_default.createElement("form", { className: "derp-form", onSubmit: async (e) => {
      e.preventDefault();
      const old = reminders.find((r) => r.sku === f.sku && r.warehouseId === f.warehouseId && (r.storeId || "") === (f.storeId || ""));
      if (await mutate({ type: "upsert", collection: "reminders", record: { ...f, id: old?.id || uid("ALERT"), safetyStock: Number(f.safetyStock), reviewDays: Number(f.reviewDays) } })) setDraft({});
    } }, /* @__PURE__ */ react_localized_default.createElement(Select, { label: "预警 SKU", required: true, value: f.sku, options: products.map((p) => ({ value: p.sku, label: p.sku })), empty: "请选择", onChange: (v) => update("sku", v) }), /* @__PURE__ */ react_localized_default.createElement(Select, { label: "预警仓库", required: true, value: f.warehouseId, options: warehouses.map((w) => ({ value: w.id, label: w.name })), empty: "请选择", onChange: (v) => update("warehouseId", v) }), /* @__PURE__ */ react_localized_default.createElement(Select, { label: "预警店铺", value: f.storeId, options: storeOptions, empty: "未指定店铺 / 通用规则", onChange: (v) => update("storeId", v) }), /* @__PURE__ */ react_localized_default.createElement(Check, { label: "启用库存预警", checked: f.enabled !== false, onChange: (v) => update("enabled", v) }), /* @__PURE__ */ react_localized_default.createElement(Input, { label: "安全库存数量", disabled: f.enabled === false, required: true, type: "number", min: "0", step: "1", value: f.safetyStock, onChange: (v) => update("safetyStock", v) }), /* @__PURE__ */ react_localized_default.createElement(Input, { label: "检查周期（天）", disabled: f.enabled === false, required: true, type: "number", min: "1", max: "365", step: "1", value: f.reviewDays, onChange: (v) => update("reviewDays", v) }), /* @__PURE__ */ react_localized_default.createElement(Check, { label: "站内提醒负责人", checked: f.notify, onChange: (v) => update("notify", v) }), /* @__PURE__ */ react_localized_default.createElement(Field, { label: "预警备注", wide: true }, /* @__PURE__ */ react_localized_default.createElement("textarea", { "aria-label": "预警备注", value: f.note || "", onChange: (e) => update("note", e.target.value) })), /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-form-footer" }, /* @__PURE__ */ react_localized_default.createElement(Button, { primary: true, type: "submit" }, "保存预警设置"))), /* @__PURE__ */ react_localized_default.createElement(Card, { title: "当前库存与预警预览" }, /* @__PURE__ */ react_localized_default.createElement(Details, { rows: [["当前可用库存", current?.available], ["锁定库存", current?.locked], ["在途数量", current?.inTransit], ["安全库存", f.safetyStock], ["当前缺口", current ? Math.max(0, Number(f.safetyStock) - current.available) : "暂无数据"], ["提醒负责人", products.find((p) => p.sku === f.sku)?.owner]] }), /* @__PURE__ */ react_localized_default.createElement("p", { className: "derp-hint" }, "提醒在插件库存列表中展示，不发送外部通知。检查周期作为本地规则保存。"))), /* @__PURE__ */ react_localized_default.createElement(Table, { label: "安全库存设置", rows: reminders, columns: [{ key: "sku", label: "SKU" }, { key: "warehouseId", label: "仓库" }, { key: "storeId", label: "店铺" }, { key: "safetyStock", label: "安全库存" }, { key: "reviewDays", label: "检查周期" }, { key: "action", label: "操作", render: (r) => /* @__PURE__ */ react_localized_default.createElement(react_localized_default.Fragment, null, /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => setDraft({ ...draft, form: r }) }, "编辑"), /* @__PURE__ */ react_localized_default.createElement(Button, { danger: true, onClick: () => mutate({ type: "delete", collection: "reminders", id: r.id }) }, "删除")) }] }));
  }
  if (route === "inventory-transit") {
    const rows = scopedTransits.filter((r) => (!context?.sku || r.sku === context.sku) && (!context?.warehouseId || r.warehouseId === context.warehouseId) && (!context?.storeId || r.storeId === context.storeId) && (!draft.status || r.status === draft.status) && (!draft.warehouseId || r.warehouseId === draft.warehouseId) && (!draft.query || [r.number, r.sku, products.find((p) => p.sku === r.sku)?.name, r.tracking].some((v) => String(v || "").toLowerCase().includes(draft.query.toLowerCase())))), f = draft.form || { sku: context?.sku || "", warehouseId: context?.warehouseId || "", quantity: 1, status: "在途" }, update = (k, v) => formSet(k, v);
    return /* @__PURE__ */ react_localized_default.createElement(Card, { title: "在途明细", actions: /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-toolbar" }, /* @__PURE__ */ react_localized_default.createElement(Button, { primary: true, onClick: () => setDraft({ ...draft, editor: !draft.editor, form: f }) }, "登记在途"), /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => exportRows(rows, "在途明细.csv") }, "导出明细")) }, /* @__PURE__ */ react_localized_default.createElement(Kpis, { items: [["在途数量", transitQuantity(rows)], ["待入库数量", rows.filter((r) => ["待入库", "已到达"].includes(r.status)).reduce((n, r) => n + r.quantity, 0)], ["在途 SKU", new Set(rows.filter((r) => r.status !== "已入库").map((r) => r.sku)).size]] }), /* @__PURE__ */ react_localized_default.createElement(Tabs, { active: draft.status || "", items: ["", "在途", "运输中", "待入库", "已入库", "异常"].map((s) => [s, s || "全部"]), onChange: (v) => set("status", v) }), /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-filterbar" }, /* @__PURE__ */ react_localized_default.createElement(Select, { label: "在途目的仓库", value: draft.warehouseId, options: warehouses.map((w) => ({ value: w.id, label: w.name })), onChange: (v) => set("warehouseId", v) }), /* @__PURE__ */ react_localized_default.createElement(Input, { label: "搜索在途明细", value: draft.query, onChange: (v) => set("query", v) }), /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => setDraft({}) }, "重置")), draft.editor && /* @__PURE__ */ react_localized_default.createElement("form", { className: "derp-form", onSubmit: async (e) => {
      e.preventDefault();
      if (await mutate({ type: "upsert", collection: "transits", record: { ...f, id: f.id || uid("TRANSIT"), quantity: Number(f.quantity) } })) setDraft({});
    } }, /* @__PURE__ */ react_localized_default.createElement(Input, { label: "在途单号", value: f.number, onChange: (v) => update("number", v) }), /* @__PURE__ */ react_localized_default.createElement(Select, { label: "来源仓库", value: f.sourceWarehouseId, empty: "未指定", options: (business.warehouses || []).map((w) => ({ value: w.id, label: w.name })), onChange: (v) => update("sourceWarehouseId", v) }), /* @__PURE__ */ react_localized_default.createElement(Select, { label: "目的仓库", required: true, value: f.warehouseId, empty: "请选择", options: warehouses.map((w) => ({ value: w.id, label: w.name })), onChange: (v) => update("warehouseId", v) }), /* @__PURE__ */ react_localized_default.createElement(Select, { label: "在途 SKU", required: true, value: f.sku, empty: "请选择", options: products.map((p) => ({ value: p.sku, label: p.sku })), onChange: (v) => update("sku", v) }), /* @__PURE__ */ react_localized_default.createElement(Select, { label: "在途店铺", value: f.storeId, options: storeOptions, empty: "未关联", onChange: (v) => update("storeId", v) }), /* @__PURE__ */ react_localized_default.createElement(Input, { label: "在途数量", required: true, type: "number", min: "1", step: "1", value: f.quantity, onChange: (v) => update("quantity", v) }), /* @__PURE__ */ react_localized_default.createElement(Input, { label: "物流单号", value: f.tracking, onChange: (v) => update("tracking", v) }), /* @__PURE__ */ react_localized_default.createElement(Input, { label: "承运商", value: f.carrier, onChange: (v) => update("carrier", v) }), /* @__PURE__ */ react_localized_default.createElement(Input, { label: "发运时间", type: "date", value: f.shipped, onChange: (v) => update("shipped", v) }), /* @__PURE__ */ react_localized_default.createElement(Input, { label: "预计到达", type: "date", value: f.expected, onChange: (v) => update("expected", v) }), /* @__PURE__ */ react_localized_default.createElement(Input, { label: "在途负责人", value: f.owner, onChange: (v) => update("owner", v) }), /* @__PURE__ */ react_localized_default.createElement(Select, { label: "在途状态", value: f.status, options: ["待发运", "在途", "运输中", "待入库", "已到达", "已入库", "异常"], onChange: (v) => update("status", v) }), /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-form-footer" }, /* @__PURE__ */ react_localized_default.createElement(Button, { primary: true, type: "submit" }, "保存在途记录"))), /* @__PURE__ */ react_localized_default.createElement("p", { className: "derp-hint" }, "在途与在库分开；标记已入库不自动增加库存，本地通过入库单、海外通过实际快照维护，避免重复计数。"), /* @__PURE__ */ react_localized_default.createElement(Table, { label: "在途明细", rows, columns: [{ key: "number", label: "在途单号" }, { key: "sku", label: "商品 / SKU", render: productCell }, { key: "sourceWarehouseId", label: "来源仓库", render: (r) => (business.warehouses || []).find((w) => w.id === r.sourceWarehouseId)?.name || "—" }, { key: "warehouseId", label: "目的仓库", render: (r) => /* @__PURE__ */ react_localized_default.createElement(Button, { source: true, onClick: () => go("warehouse-detail", r.warehouseId) }, warehouses.find((w) => w.id === r.warehouseId)?.name) }, { key: "quantity", label: "数量" }, { key: "status", label: "状态", render: (r) => /* @__PURE__ */ react_localized_default.createElement(Badge, null, r.status) }, { key: "shipped", label: "发运时间" }, { key: "expected", label: "预计到货" }, { key: "carrier", label: "承运商" }, { key: "tracking", label: "物流单号" }, { key: "owner", label: "负责人" }, { key: "action", label: "操作", render: (r) => /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => setDraft({ ...draft, editor: true, form: r }) }, "编辑记录") }] }));
  }
  return /* @__PURE__ */ react_localized_default.createElement(Empty, null, "页面未找到");
}
function LedgerTable({ rows, go, scope, business }) {
  return /* @__PURE__ */ react_localized_default.createElement(Table, { label: "库存流水", rows, columns: [{ key: "time", label: "时间" }, { key: "sku", label: "SKU" }, { key: "warehouseId", label: "仓库", render: (r) => (business.warehouses || []).find((w) => w.id === r.warehouseId)?.name || r.warehouseId }, { key: "storeId", label: "店铺" }, { key: "batch", label: "批次" }, { key: "kind", label: "业务类型", render: (r) => ({ inbound: "入库", outbound: "出库", stocktake: "盘点调整", snapshot: "快照调整", quality: "质检调整" })[r.kind] || r.kind }, { key: "movementId", label: "关联单据", render: (r) => r.movementId && scope !== "overseas" ? /* @__PURE__ */ react_localized_default.createElement(Button, { source: true, onClick: () => go({ module: "warehouse", route: r.kind + "-detail", scope: "local", entity: r.movementId }) }, r.movementId) : r.movementId || "快照记录" }, { key: "before", label: "变更前" }, { key: "delta", label: "变更数量" }, { key: "after", label: "变更后" }, { key: "operator", label: "操作人" }, { key: "reason", label: "说明" }] });
}
function SnapshotEditor({ business, draft, setDraft, mutate, warehouses, products }) {
  const f = draft.stockForm || {}, update = (k, v) => setDraft({ ...draft, stockForm: { ...f, [k]: v } }), rows = (business.stocks || []).filter((r) => warehouses.some((w) => w.id === r.warehouseId));
  return /* @__PURE__ */ react_localized_default.createElement(Card, { title: "海外实体仓库存记录" }, /* @__PURE__ */ react_localized_default.createElement("p", { className: "derp-hint" }, "维护实际库存快照并生成差异流水，独立于FBA，不提供仓位或出入库单。"), /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => setDraft({ ...draft, snapshotEditor: !draft.snapshotEditor }) }, "维护库存快照"), draft.snapshotEditor && /* @__PURE__ */ react_localized_default.createElement("form", { className: "derp-form", onSubmit: async (e) => {
    e.preventDefault();
    if (await mutate({ type: "saveStockSnapshot", record: { ...f, id: f.id || uid("STOCK"), quantity: Number(f.quantity), locked: Number(f.locked || 0) } })) setDraft({});
  } }, /* @__PURE__ */ react_localized_default.createElement(Select, { label: "库存仓库", required: true, disabled: !!f.id, value: f.warehouseId, options: warehouses.map((w) => ({ value: w.id, label: w.name })), empty: "请选择", onChange: (v) => update("warehouseId", v) }), /* @__PURE__ */ react_localized_default.createElement(Select, { label: "库存 SKU", required: true, disabled: !!f.id, value: f.sku, options: products.map((p) => ({ value: p.sku, label: p.sku })), empty: "请选择", onChange: (v) => update("sku", v) }), /* @__PURE__ */ react_localized_default.createElement(Input, { label: "快照店铺ID", disabled: !!f.id, value: f.storeId, onChange: (v) => update("storeId", v) }), /* @__PURE__ */ react_localized_default.createElement(Input, { label: "批次", disabled: !!f.id, value: f.batch, onChange: (v) => update("batch", v) }), /* @__PURE__ */ react_localized_default.createElement(Input, { label: "快照总量", required: true, type: "number", min: "0", value: f.quantity, onChange: (v) => update("quantity", v) }), /* @__PURE__ */ react_localized_default.createElement(Input, { label: "快照锁定量", type: "number", min: "0", value: f.locked, onChange: (v) => update("locked", v) }), /* @__PURE__ */ react_localized_default.createElement(Input, { label: "快照调整原因", value: f.reason, onChange: (v) => update("reason", v) }), /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-form-footer" }, /* @__PURE__ */ react_localized_default.createElement(Button, { primary: true, type: "submit" }, "保存库存快照"))), /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-toolbar" }, rows.map((r) => /* @__PURE__ */ react_localized_default.createElement(Button, { key: r.id, onClick: () => setDraft({ ...draft, snapshotEditor: true, stockForm: r }) }, `编辑 ${r.sku} · ${warehouses.find((w) => w.id === r.warehouseId)?.name} · ${r.batch || "未分批"}`))));
}

// src/client/WarehouseCatalog.jsx
function WarehouseEditor({ form, update, save }) {
  return /* @__PURE__ */ react_localized_default.createElement("form", { className: "derp-form", onSubmit: save }, /* @__PURE__ */ react_localized_default.createElement(Input, { label: "仓库名称", required: true, value: form.name, onChange: (v) => update("name", v) }), /* @__PURE__ */ react_localized_default.createElement(Input, { label: "仓库编码", value: form.code, onChange: (v) => update("code", v) }), /* @__PURE__ */ react_localized_default.createElement(Input, { label: "仓库负责人", value: form.manager, onChange: (v) => update("manager", v) }), /* @__PURE__ */ react_localized_default.createElement(Input, { label: "国家", value: form.country, onChange: (v) => update("country", v) }), /* @__PURE__ */ react_localized_default.createElement(Input, { label: "城市", value: form.city, onChange: (v) => update("city", v) }), /* @__PURE__ */ react_localized_default.createElement(Input, { label: "地址", value: form.address, onChange: (v) => update("address", v) }), /* @__PURE__ */ react_localized_default.createElement(Select, { label: "仓库状态", value: form.status, empty: "请选择", options: ["启用", "停用"], onChange: (v) => update("status", v) }), /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-form-footer" }, /* @__PURE__ */ react_localized_default.createElement(Button, { primary: true, type: "submit" }, "保存仓库")));
}
function WarehouseCatalog({ route, entity, scope = "local", business, draft, setDraft, mutate, go }) {
  const warehouses = (business.warehouses || []).filter((w) => isOverseas(w) === (scope === "overseas")), ids = new Set(warehouses.map((w) => w.id)), stocks = (business.stocks || []).filter((r) => ids.has(r.warehouseId)), locations = (business.locations || []).filter((l) => ids.has(l.warehouseId)), id = typeof entity === "object" ? entity?.warehouseId || entity?.id : entity, warehouse = warehouses.find((w) => w.id === id), set = (k, v) => setDraft({ ...draft, [k]: v, page: 1 }), [print, setPrint] = (0, react_localized_exports.useState)(false), stats = (w) => {
    const rows = stocks.filter((r) => r.warehouseId === w.id), loc = locations.filter((l) => l.warehouseId === w.id), capacity = loc.length && loc.every((l) => l.capacity != null) ? loc.reduce((n, l) => n + Number(l.capacity), 0) : null;
    return { ...w, quantity: rows.reduce((n, r) => n + r.quantity, 0), available: rows.reduce((n, r) => n + availableStock(r), 0), locked: rows.reduce((n, r) => n + r.locked, 0), skus: new Set(rows.map((r) => r.sku)).size, positions: loc.length, capacity, utilization: capacity ? stocks.filter((r) => r.warehouseId === w.id && r.locationId).reduce((n, r) => n + r.quantity, 0) / capacity * 100 : null };
  }, filtered = warehouses.map(stats).filter((w) => (!draft.warehouseId || w.id === draft.warehouseId) && (!draft.status || w.status === draft.status) && (!draft.query || [w.name, w.code, w.manager, w.country, w.city].some((v) => String(v || "").toLowerCase().includes(draft.query.toLowerCase())))), form = draft.form || warehouse || { name: "", status: "启用", type: scope }, update = (k, v) => setDraft({ ...draft, form: { ...form, [k]: v } }), save = async (e) => {
    e.preventDefault();
    const r = { ...form, id: warehouse?.id || uid("WH"), type: scope };
    if (await mutate({ type: "upsert", collection: "warehouses", record: r })) {
      setDraft({});
      go("warehouse-detail", r.id);
    }
  }, ledger = (business.ledger || []).filter((l) => ids.has(l.warehouseId) && (!id || l.warehouseId === id) && (!draft.query || [l.sku, l.movementId, l.batch, l.reason].some((v) => String(v || "").includes(draft.query))));
  const columns = [{ key: "name", label: "仓库名称 / 编码", render: (w) => /* @__PURE__ */ react_localized_default.createElement(react_localized_default.Fragment, null, /* @__PURE__ */ react_localized_default.createElement(Button, { source: true, onClick: () => go("warehouse-detail", w.id) }, w.name), /* @__PURE__ */ react_localized_default.createElement("small", null, w.code || w.id)) }, { key: "type", label: "仓库类型", render: () => scope === "overseas" ? "海外仓" : "本地仓" }, { key: "region", label: "所在地区", render: (w) => [w.country, w.city].filter(Boolean).join(" / ") }, { key: "manager", label: "负责人" }, ...scope === "local" ? [{ key: "positions", label: "仓位数" }] : [], { key: "skus", label: "SKU数" }, { key: "quantity", label: "当前库存" }, { key: "available", label: "可用数量" }, { key: "locked", label: "锁定数量" }, ...scope === "local" ? [{ key: "utilization", label: "仓容占用", render: (w) => w.utilization == null ? "未设置容量" : fmt(w.utilization, 1) + "%" }] : [], { key: "status", label: "状态", render: (w) => /* @__PURE__ */ react_localized_default.createElement(Badge, null, w.status) }, { key: "action", label: "操作", render: (w) => /* @__PURE__ */ react_localized_default.createElement(react_localized_default.Fragment, null, /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => go("warehouse-detail", w.id) }, "明细 / 编辑"), /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => go("warehouse-ledger", w.id) }, "流水")) }];
  if (draft.editor && !warehouse) return /* @__PURE__ */ react_localized_default.createElement(Card, { title: "新增仓库", actions: /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => setDraft({}) }, "取消新增") }, /* @__PURE__ */ react_localized_default.createElement(WarehouseEditor, { ...{ form, update, save } }));
  if (route === "warehouse-ledger") return /* @__PURE__ */ react_localized_default.createElement(Card, { title: scope === "overseas" ? "仓库库存流水" : "仓库流水", actions: /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => exportRows(ledger, "仓库流水.csv") }, "导出流水") }, /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => go("warehouse-detail", id) }, "返回仓库明细"), /* @__PURE__ */ react_localized_default.createElement(Input, { label: "搜索当前列表", value: draft.query, placeholder: "SKU / 单号 / 批次", onChange: (v) => set("query", v) }), /* @__PURE__ */ react_localized_default.createElement(LedgerTable, { rows: ledger, ...{ go, scope, business } }));
  if (route === "warehouse-detail") {
    if (!warehouse) return /* @__PURE__ */ react_localized_default.createElement(Empty, { action: /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => go("warehouses") }, "返回仓库列表") }, "未找到此范围的仓库");
    const stat = stats(warehouse), rows = inventoryRows(business, scope, {}).filter((r) => r.warehouseId === warehouse.id), loc = locations.filter((l) => l.warehouseId === warehouse.id);
    return /* @__PURE__ */ react_localized_default.createElement(react_localized_default.Fragment, null, /* @__PURE__ */ react_localized_default.createElement(Card, { sourceTitle: true, title: `${warehouse.name} · 仓库明细`, actions: /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-toolbar" }, /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => go("warehouses") }, "返回仓库列表"), /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => set("editor", !draft.editor) }, "编辑仓库"), /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => setPrint(true) }, "导出报表")) }, /* @__PURE__ */ react_localized_default.createElement(Kpis, { items: [["当前库存", stat.quantity], ["SKU数", stat.skus], ["可用数量", stat.available], ["锁定数量", stat.locked], ...scope === "local" ? [["管理仓位", stat.positions], ["仓容占用", stat.utilization == null ? "未设置容量" : fmt(stat.utilization, 1) + "%"]] : []] }), draft.editor ? /* @__PURE__ */ react_localized_default.createElement(WarehouseEditor, { ...{ form, update, save } }) : /* @__PURE__ */ react_localized_default.createElement(Details, { rows: [["仓库编码", warehouse.code || warehouse.id], ["仓库名称", warehouse.name], ["仓库类型", scope === "overseas" ? "海外仓" : "本地仓"], ["所在地区", [warehouse.country, warehouse.city].filter(Boolean).join(" / ")], ["负责人", warehouse.manager], ["地址", warehouse.address], ["管理状态", warehouse.status]] }), /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-toolbar" }, /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => go("warehouse-ledger", warehouse.id) }, "仓库流水"), /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => go({ module: "inventory", route: "warehouse-detail", scope, entity: warehouse.id }) }, "查看仓库库存"), scope === "local" && /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => go("locations", { warehouseId: warehouse.id }) }, "仓位管理")), /* @__PURE__ */ react_localized_default.createElement(Tabs, { active: draft.tab || "stock", items: scope === "overseas" ? [["stock", "库存明细"], ["ledger", "库存流水"]] : [["stock", "库存明细"], ["locations", "仓位分布"], ["ledger", "作业记录"]], onChange: (v) => set("tab", v) }), draft.tab === "ledger" ? /* @__PURE__ */ react_localized_default.createElement(LedgerTable, { rows: ledger, ...{ go, scope, business } }) : draft.tab === "locations" && scope === "local" ? /* @__PURE__ */ react_localized_default.createElement(Table, { label: "仓库仓位分布", rows: loc.map((l) => ({ ...l, ...locationMetrics(l, stocks) })), columns: [{ key: "code", label: "仓位", render: (l) => /* @__PURE__ */ react_localized_default.createElement(Button, { source: true, onClick: () => go("location-detail", l.id) }, l.code || l.name) }, { key: "type", label: "类型" }, { key: "capacity", label: "最大容量" }, { key: "used", label: "已用容量" }, { key: "remaining", label: "剩余容量" }, { key: "status", label: "管理状态" }] }) : /* @__PURE__ */ react_localized_default.createElement(Table, { label: "当前仓库库存", rows, columns: [{ key: "sku", label: "品名 / SKU", render: (r) => /* @__PURE__ */ react_localized_default.createElement(Button, { source: true, onClick: () => go({ module: "inventory", route: "sku-detail", scope, entity: r.sku }) }, r.name, " / ", r.sku) }, { key: "storeId", label: "店铺" }, { key: "batch", label: "批次" }, { key: "quantity", label: "总量" }, { key: "available", label: "可用量" }, { key: "locked", label: "锁定量" }] })), print && /* @__PURE__ */ react_localized_default.createElement(PrintReport, { title: "仓库报表", rows: [stat], onClose: () => setPrint(false) }));
  }
  return /* @__PURE__ */ react_localized_default.createElement(react_localized_default.Fragment, null, /* @__PURE__ */ react_localized_default.createElement(Kpis, { items: [["仓库数量", filtered.length], ["当前库存", filtered.reduce((n, w) => n + w.quantity, 0)], ["可用数量", filtered.reduce((n, w) => n + w.available, 0)], ["锁定数量", filtered.reduce((n, w) => n + w.locked, 0)]] }), /* @__PURE__ */ react_localized_default.createElement(Card, { title: `${scope === "overseas" ? "海外" : "本地"}仓库列表`, actions: /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-toolbar" }, /* @__PURE__ */ react_localized_default.createElement(Button, { primary: true, onClick: () => set("editor", !draft.editor) }, "新增仓库"), /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => exportRows(filtered, "仓库列表.csv") }, "导出 CSV")) }, /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-filterbar" }, /* @__PURE__ */ react_localized_default.createElement(Select, { label: "仓库筛选", value: draft.warehouseId, options: warehouses.map((w) => ({ value: w.id, label: w.name })), onChange: (v) => set("warehouseId", v) }), /* @__PURE__ */ react_localized_default.createElement(Select, { label: "仓库状态筛选", value: draft.status, options: ["启用", "停用"], onChange: (v) => set("status", v) }), /* @__PURE__ */ react_localized_default.createElement(Input, { label: "搜索当前列表", value: draft.query, onChange: (v) => set("query", v) }), /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => setDraft({}) }, "重置")), draft.editor && /* @__PURE__ */ react_localized_default.createElement(WarehouseEditor, { ...{ form, update, save } }), /* @__PURE__ */ react_localized_default.createElement(Table, { label: "仓库列表", rows: filtered, columns, page: draft.page || 1, onPage: (page) => set("page", page) })));
}
function LocationsPage({ route, entity, scope = "local", business, draft, setDraft, mutate, go }) {
  const [print, setPrint] = (0, react_localized_exports.useState)(false), warehouses = (business.warehouses || []).filter((w) => !isOverseas(w)), stocks = (business.stocks || []).filter((s) => warehouses.some((w) => w.id === s.warehouseId)), id = typeof entity === "object" ? entity?.id : entity, all = (business.locations || []).filter((l) => warehouses.some((w) => w.id === l.warehouseId)).map((l) => ({ ...l, ...locationMetrics(l, stocks) })), location = all.find((l) => l.id === id), form = draft.form || (location ? (business.locations || []).find((l) => l.id === id) : { name: "", code: "", warehouseId: entity?.warehouseId || "", status: "启用", type: "存储位", mixedSku: true, mixedBatch: true }), update = (k, v) => setDraft({ ...draft, form: { ...form, [k]: v } }), set = (k, v) => setDraft({ ...draft, [k]: v, page: 1, selected: [] }), rows = all.filter((l) => (!draft.warehouseId || l.warehouseId === draft.warehouseId) && (!draft.status || l.status === draft.status) && (!draft.query || [l.name, l.code, l.area, l.rack].some((v) => String(v || "").toLowerCase().includes(draft.query.toLowerCase())))), selected = rows.filter((l) => (draft.selected || []).includes(l.id)), save = async (e) => {
    e.preventDefault();
    const r = { ...form, id: location?.id || uid("LOC") };
    if (await mutate({ type: "upsert", collection: "locations", record: r })) {
      setDraft({});
      go("location-detail", r.id);
    }
  };
  if (scope === "overseas") return /* @__PURE__ */ react_localized_default.createElement(Empty, null, "海外仓不提供仓位管理");
  if (route === "location-detail" && !location) return /* @__PURE__ */ react_localized_default.createElement(Empty, null, "未找到仓位");
  const editor = /* @__PURE__ */ react_localized_default.createElement("form", { className: "derp-form", onSubmit: save }, /* @__PURE__ */ react_localized_default.createElement(Select, { label: "所属仓库", required: true, value: form.warehouseId, empty: "请选择仓库", options: warehouses.map((w) => ({ value: w.id, label: w.name })), onChange: (v) => update("warehouseId", v) }), [["name", "仓位名称", true], ["code", "仓位编码"], ["area", "库区"], ["rack", "货架"], ["level", "层级"], ["position", "库位"], ["barcode", "条码 / 二维码"], ["reason", "停用或锁定原因"]].map(([k, label, required]) => /* @__PURE__ */ react_localized_default.createElement(Input, { key: k, label, required: required || k === "reason" && ["停用", "锁定"].includes(form.status), placeholder: k === "code" ? "例如 A-01-01，可自定义" : void 0, value: form[k], onChange: (v) => update(k, v) })), /* @__PURE__ */ react_localized_default.createElement(Select, { label: "仓位类型", value: form.type, options: ["收货暂存位", "存储位", "拣货位", "复核暂存位", "异常位"], onChange: (v) => update("type", v) }), /* @__PURE__ */ react_localized_default.createElement(Select, { label: "管理状态", value: form.status, options: ["启用", "停用", "锁定"], onChange: (v) => update("status", v) }), /* @__PURE__ */ react_localized_default.createElement(Input, { label: "最大容量 (件)", type: "number", min: "0", step: "1", value: form.capacity, onChange: (v) => update("capacity", number(v)) }), /* @__PURE__ */ react_localized_default.createElement(Check, { label: "多SKU混放", checked: form.mixedSku !== false, onChange: (v) => update("mixedSku", v) }), /* @__PURE__ */ react_localized_default.createElement(Check, { label: "不同批次混放", checked: form.mixedBatch !== false, onChange: (v) => update("mixedBatch", v) }), /* @__PURE__ */ react_localized_default.createElement(Field, { label: "存放规则", wide: true }, /* @__PURE__ */ react_localized_default.createElement("textarea", { "aria-label": "存放规则", value: form.rules || "", onChange: (e) => update("rules", e.target.value) })), /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-form-footer" }, /* @__PURE__ */ react_localized_default.createElement(Button, { primary: true, type: "submit" }, "保存仓位")));
  if (draft.editor && !location) return /* @__PURE__ */ react_localized_default.createElement(Card, { title: "新增仓位", actions: /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => setDraft({}) }, "取消新增") }, editor);
  const columns = [{ key: "code", label: "仓位编码 / 名称", render: (l) => /* @__PURE__ */ react_localized_default.createElement(react_localized_default.Fragment, null, /* @__PURE__ */ react_localized_default.createElement(Button, { source: true, onClick: () => go("location-detail", l.id) }, l.code || l.id), /* @__PURE__ */ react_localized_default.createElement("small", null, l.name)) }, { key: "path", label: "位置 / 类型", render: (l) => /* @__PURE__ */ react_localized_default.createElement(react_localized_default.Fragment, null, [warehouses.find((w) => w.id === l.warehouseId)?.name, l.area, l.rack, l.level, l.position].filter(Boolean).join(" / "), /* @__PURE__ */ react_localized_default.createElement("small", null, l.type)) }, { key: "status", label: "管理状态", render: (l) => /* @__PURE__ */ react_localized_default.createElement(react_localized_default.Fragment, null, /* @__PURE__ */ react_localized_default.createElement(Badge, null, l.status), /* @__PURE__ */ react_localized_default.createElement("small", null, l.reason)) }, { key: "occupancy", label: "占用状态" }, { key: "capacity", label: "最大容量" }, { key: "used", label: "已用容量" }, { key: "remaining", label: "剩余容量" }, { key: "skus", label: "库存SKU数" }, { key: "action", label: "操作", render: (l) => /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => go("location-detail", l.id) }, "详情") }];
  return /* @__PURE__ */ react_localized_default.createElement(react_localized_default.Fragment, null, /* @__PURE__ */ react_localized_default.createElement(Card, { title: location ? `${location.name} · 仓位详情` : "仓位管理", sourceTitle: true, actions: /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-toolbar" }, location ? /* @__PURE__ */ react_localized_default.createElement(react_localized_default.Fragment, null, /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => go("locations") }, "返回仓位列表"), /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => set("editor", !draft.editor) }, "编辑仓位")) : /* @__PURE__ */ react_localized_default.createElement(Button, { primary: true, onClick: () => set("editor", !draft.editor) }, "新增仓位"), /* @__PURE__ */ react_localized_default.createElement(Button, { disabled: !location && !selected.length, onClick: () => setPrint(true) }, "打印仓位标签")) }, draft.editor && editor, location ? /* @__PURE__ */ react_localized_default.createElement(react_localized_default.Fragment, null, /* @__PURE__ */ react_localized_default.createElement(Details, { rows: [["仓位编码", location.code || "未设置（可在编辑仓位中填写）"], ["仓位名称", location.name], ["位置层级", [location.area, location.rack, location.level, location.position].filter(Boolean).join(" / ")], ["仓位类型", location.type], ["管理状态", location.status], ["状态原因", location.reason], ["最大容量", location.capacity], ["已用容量", location.used], ["剩余容量", location.remaining], ["占用状态", location.occupancy], ["多SKU混放", location.mixedSku === false ? "不允许" : "允许"], ["不同批次混放", location.mixedBatch === false ? "不允许" : "允许"], ["允许存放范围", location.rules]] }), /* @__PURE__ */ react_localized_default.createElement(Tabs, { active: draft.tab || "stock", items: [["stock", "当前库存"], ["ledger", "作业记录"]], onChange: (v) => set("tab", v) }), draft.tab === "ledger" ? /* @__PURE__ */ react_localized_default.createElement(LedgerTable, { rows: (business.ledger || []).filter((r) => r.locationId === location.id && r.warehouseId === location.warehouseId), ...{ go, scope, business } }) : /* @__PURE__ */ react_localized_default.createElement(Table, { label: "仓位库存", rows: stocks.filter((r) => r.locationId === location.id && r.warehouseId === location.warehouseId), columns: [{ key: "sku", label: "SKU" }, { key: "storeId", label: "店铺" }, { key: "batch", label: "批次" }, { key: "quantity", label: "在库数量" }, { key: "available", label: "可拣数量", render: availableStock }, { key: "locked", label: "锁定量" }] })) : /* @__PURE__ */ react_localized_default.createElement(react_localized_default.Fragment, null, /* @__PURE__ */ react_localized_default.createElement(Tabs, { active: draft.status || "", items: ["", "启用", "锁定", "停用"].map((s) => [s, s || "全部"]), onChange: (v) => set("status", v) }), /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-filterbar" }, /* @__PURE__ */ react_localized_default.createElement(Select, { label: "仓库筛选", value: draft.warehouseId, options: warehouses.map((w) => ({ value: w.id, label: w.name })), onChange: (v) => set("warehouseId", v) }), /* @__PURE__ */ react_localized_default.createElement(Select, { label: "管理状态筛选", value: draft.status, options: ["启用", "锁定", "停用"], onChange: (v) => set("status", v) }), /* @__PURE__ */ react_localized_default.createElement(Input, { label: "搜索当前列表", value: draft.query, onChange: (v) => set("query", v) })), /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-reference-location-layout" }, /* @__PURE__ */ react_localized_default.createElement(Card, { title: "位置层级" }, warehouses.map((w) => /* @__PURE__ */ react_localized_default.createElement("section", { key: w.id }, /* @__PURE__ */ react_localized_default.createElement(Button, { source: true, onClick: () => set("warehouseId", w.id) }, w.name), all.filter((l) => l.warehouseId === w.id).map((l) => /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-reference-tree", key: l.id }, /* @__PURE__ */ react_localized_default.createElement("span", null, l.area || "未填写库区", " / ", l.rack || "未填写货架"), /* @__PURE__ */ react_localized_default.createElement(Button, { source: true, onClick: () => go("location-detail", l.id) }, l.code || l.name)))))), /* @__PURE__ */ react_localized_default.createElement(Table, { label: "仓位列表", rows, columns, selection: draft.selected || [], onSelection: (selected2) => setDraft({ ...draft, selected: selected2 }), page: draft.page || 1, onPage: (v) => set("page", v) })))), print && /* @__PURE__ */ react_localized_default.createElement(PrintProducts, { products: (location ? [location] : selected).map((l) => ({ id: l.id, sku: l.barcode || l.code || l.name, name: l.name })), onClose: () => setPrint(false) }));
}

// src/host/warehouse-ops.mjs
var movementConfig = { outbound: { title: "出库单", initial: "待提交", ready: "待出库", done: "已完成", cancel: "已撤销" }, inbound: { title: "入库单", initial: "待提交", ready: "待入库", done: "已完成", cancel: "已撤销" }, stocktake: { title: "盘点单", initial: "待盘点", ready: "盘点中", done: "已盘点", cancel: "已作废" }, receipts: { title: "收货单", initial: "待收货", ready: "待审批", done: "已完成", cancel: "已驳回" } };
var movementStockRows = (s, d) => s.stocks.filter((r) => r.warehouseId === d.warehouseId && r.sku === d.sku && (!d.locationId || r.locationId === d.locationId) && (!d.storeId || (r.storeId || "") === d.storeId) && (!d.batch || (r.batch || "") === d.batch));
function availableMovementActions(docs) {
  if (!docs.length) return [];
  return ["submit", "start", "confirm", "cancel", "reject", "urgent", "void"].filter((action) => docs.every((d) => {
    const cfg = movementConfig[d.kind];
    if (action === "void") return !!cfg && ["已完成", "已盘点"].includes(d.status);
    if (!cfg || ["已完成", "已盘点", "已撤销", "已作废", "已驳回"].includes(d.status)) return false;
    if (action === "urgent") return true;
    if (action === "cancel") return d.kind !== "receipts";
    if (action === "reject") return d.kind === "receipts";
    if (action === "confirm") return !d.workflowVersion || d.status === cfg.ready;
    return (d.status === cfg.initial || d.status === "待提交") && (d.kind === "stocktake" ? action === "start" : action === "submit");
  }));
}

// src/client/MovementPage.jsx
function MovementPage({ route, entity, scope = "local", business, draft, setDraft, mutate, go }) {
  const [tool, setTool] = (0, react_localized_exports.useState)(null), [action, setAction] = (0, react_localized_exports.useState)(""), [actionRows, setActionRows] = (0, react_localized_exports.useState)(null), [error, setError] = (0, react_localized_exports.useState)(""), [busy, setBusy] = (0, react_localized_exports.useState)(false), warehouses = (business.warehouses || []).filter((w) => !isOverseas(w)), ids = new Set(warehouses.map((w) => w.id)), records = (business.movements || []).filter((m) => ids.has(m.warehouseId)), kind = route.replace("-detail", ""), cfg = movementConfig[kind], identifier = typeof entity === "object" ? entity?.id : entity, record2 = records.find((m) => m.id === identifier && m.kind === kind), set = (k, v) => setDraft({ ...draft, [k]: v, page: 1, selected: [] }), lookup = (rows, id) => rows.find((r) => r.id === id)?.name || "—", products = business.products || [], locations = (business.locations || []).filter((l) => ids.has(l.warehouseId));
  if (scope === "overseas") return /* @__PURE__ */ react_localized_default.createElement(Empty, null, "海外仓不提供出入库功能");
  if (route === "movement-home") {
    const completed = records.filter((r) => ["已完成", "已盘点"].includes(r.status)), byDay = {};
    for (const r of completed) {
      const day = String(r.confirmedAt || r.createdAt || "").slice(0, 10);
      if (day) byDay[day] = (byDay[day] || 0) + Number(r.quantity || 0);
    }
    return /* @__PURE__ */ react_localized_default.createElement(react_localized_default.Fragment, null, /* @__PURE__ */ react_localized_default.createElement(Kpis, { items: Object.entries(movementConfig).map(([k, c]) => [c.title, records.filter((r) => r.kind === k && !["已完成", "已盘点", "已撤销", "已作废", "已驳回"].includes(r.status)).length, "待处理单据"]) }), /* @__PURE__ */ react_localized_default.createElement(Card, { title: "出入库工作台" }, /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-movement-links" }, Object.entries(movementConfig).map(([k, c]) => /* @__PURE__ */ react_localized_default.createElement(Button, { primary: true, key: k, onClick: () => go(k) }, /* @__PURE__ */ react_localized_default.createElement("b", null, c.title), /* @__PURE__ */ react_localized_default.createElement("span", null, "查看三级单据列表 →"))))), /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-reference-grid" }, /* @__PURE__ */ react_localized_default.createElement(Card, { title: "作业数量趋势" }, Object.entries(byDay).sort().slice(-7).map(([day, n]) => /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-reference-bar", key: day }, /* @__PURE__ */ react_localized_default.createElement("span", null, day, " · ", n), /* @__PURE__ */ react_localized_default.createElement("i", null, /* @__PURE__ */ react_localized_default.createElement("b", { style: { width: Math.min(100, n / Math.max(1, ...Object.values(byDay)) * 100) + "%" } })))), !completed.length && /* @__PURE__ */ react_localized_default.createElement(Empty, null)), /* @__PURE__ */ react_localized_default.createElement(Card, { title: "作业待办" }, Object.entries(movementConfig).map(([k, c]) => /* @__PURE__ */ react_localized_default.createElement("p", { key: k }, /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => go(k) }, c.title), " · ", records.filter((r) => r.kind === k && !["已完成", "已盘点", "已撤销", "已作废", "已驳回"].includes(r.status)).length, " 笔待处理")))), /* @__PURE__ */ react_localized_default.createElement(Card, { title: "最近单据" }, /* @__PURE__ */ react_localized_default.createElement(Table, { label: "最近出入库单据", rows: [...records].reverse().slice(0, 20), columns: [{ key: "number", label: "单据号", render: (r) => /* @__PURE__ */ react_localized_default.createElement(Button, { source: true, onClick: () => go(r.kind + "-detail", r.id) }, r.number || r.id) }, { key: "kind", label: "类型", render: (r) => movementConfig[r.kind]?.title }, { key: "sku", label: "SKU" }, { key: "quantity", label: "数量" }, { key: "status", label: "状态", render: (r) => /* @__PURE__ */ react_localized_default.createElement(Badge, null, r.status) }] })));
  }
  if (!cfg) return /* @__PURE__ */ react_localized_default.createElement(Empty, null, "页面未找到");
  const list = records.filter((r) => r.kind === kind && (!draft.status || r.status === draft.status) && (!draft.warehouseId || r.warehouseId === draft.warehouseId) && (!draft.type || r.type === draft.type) && (!draft.from || localDate(r.createdAt || r.created) >= draft.from) && (!draft.to || localDate(r.createdAt || r.created) <= draft.to) && (!draft.query || [r.number, r.id, r.sku, products.find((p) => p.sku === r.sku)?.name, r.note].some((v) => String(v || "").toLowerCase().includes(draft.query.toLowerCase())))), chosen = route.endsWith("-detail") ? record2 ? [record2] : [] : list.filter((r) => (draft.selected || []).includes(r.id)), done = (r) => ["已完成", "已盘点", "已撤销", "已作废", "已驳回"].includes(r.status), purchase = (business.purchases || []).find((p) => p.id === entity?.purchaseId), form = draft.form || record2 || { kind, workflowVersion: 1, warehouseId: purchase?.warehouseId || "", locationId: "", sku: purchase?.items?.length === 1 ? purchase.items[0].sku : "", quantity: 1, actual: null, purchaseId: purchase?.id || "", status: cfg.initial, defective: 0, pendingQuality: 0, storeId: purchase?.storeId || "", batch: "", urgent: false }, update = (k, v) => setDraft((d) => ({ ...d, form: { ...d.form || form, [k]: v } })), book = movementStockRows(business, form).reduce((n, r) => n + r.quantity, 0), amounts = (r) => kind === "stocktake" ? [["账面数量", r.book ?? movementStockRows(business, r).reduce((n, s) => n + s.quantity, 0)], ["实盘数量", r.actual], ["差异数量", r.actual == null ? null : r.actual - (r.book ?? movementStockRows(business, r).reduce((n, s) => n + s.quantity, 0))]] : kind === "receipts" ? [["通知收货量", r.notified ?? r.quantity], ["收货量", r.quantity], ["待检量", r.pendingQuality || 0], ["已检量", Number(r.quantity || 0) - Number(r.pendingQuality || 0)]] : kind === "outbound" ? [["可用出库量", Number(r.quantity || 0) - Number(r.defective || 0)], ["次品出库量", r.defective || 0], ["待发货量", done(r) || r.confirmedAt ? 0 : r.quantity]] : [["入库量", r.quantity], ["良品量", Number(r.quantity || 0) - Number(r.defective || 0) - Number(r.pendingQuality || 0)], ["次品量", r.defective || 0], ["待检量", r.pendingQuality || 0]];
  const operating = actionRows || chosen, labels = { submit: kind === "receipts" ? "提交审批" : "提交单据", start: "开始盘点", confirm: kind === "receipts" ? "审批通过并确认收货" : kind === "stocktake" ? "确认盘点差异" : kind === "inbound" ? "确认入库" : "确认出库", cancel: "撤销单据", reject: "驳回收货单", urgent: "加急", void: "作废单据" };
  const openAction = (rows, next = null) => {
    const options = availableMovementActions(rows);
    setError("");
    if (!options.length) {
      setError("所选单据没有共同可用操作，请按状态筛选后重新选择；已作废、已撤销、已驳回单据仅可查看。");
      return;
    }
    setActionRows(next ? rows : null);
    setAction(next || options[0]);
    setTool("action");
  };
  const rowActions = (r) => /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-toolbar" }, availableMovementActions([r]).filter((a) => a !== "urgent").map((a) => /* @__PURE__ */ react_localized_default.createElement(Button, { key: a, primary: ["submit", "start", "confirm"].includes(a), danger: ["void", "cancel", "reject"].includes(a), onClick: () => openAction([r], a) }, labels[a])));
  const reportRows = chosen.map((r) => ({ 单号: r.number || r.id, 类型: cfg.title, 仓库: lookup(warehouses, r.warehouseId), SKU: r.sku, 店铺: r.storeId, 仓位: r.locationId, 批次: r.batch, 数量: r.quantity, 实盘: r.actual, 状态: r.status, 操作人: r.operator, 备注: r.note }));
  const execute = async () => {
    setBusy(true);
    setError("");
    try {
      if (await mutate({ type: "movementAction", action, ids: operating.map((r) => r.id), expectedUpdated: Object.fromEntries(operating.map((r) => [r.id, r.updated])) }, { throwOnError: true })) {
        setTool(null);
        setDraft({ ...draft, selected: [] });
      } else setError("作业没有保存，请核对页面错误；原数据保持。");
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };
  const editor = /* @__PURE__ */ react_localized_default.createElement("form", { className: "derp-form", onSubmit: async (e) => {
    e.preventDefault();
    const saved = { ...form, id: record2?.id || uid(kind.toUpperCase()), number: form.number || `${kind.toUpperCase()}-${Date.now()}`, kind, workflowVersion: record2?.workflowVersion ?? 1, createdAt: record2?.createdAt || (/* @__PURE__ */ new Date()).toISOString() };
    if (await mutate({ type: "upsert", collection: "movements", record: saved })) {
      setDraft({});
      go(kind + "-detail", saved.id);
    }
  } }, /* @__PURE__ */ react_localized_default.createElement(Input, { label: "作业单号", value: form.number, placeholder: "留空自动生成", onChange: (v) => update("number", v) }), /* @__PURE__ */ react_localized_default.createElement(Select, { label: "作业仓库", required: true, value: form.warehouseId, empty: "请选择", options: warehouses.filter((w) => w.status !== "停用" || w.id === form.warehouseId).map((w) => ({ value: w.id, label: w.name })), onChange: (v) => setDraft({ ...draft, form: { ...form, warehouseId: v, locationId: "", purchaseId: "" } }) }), /* @__PURE__ */ react_localized_default.createElement(Select, { label: "作业仓位", value: form.locationId, empty: "不指定仓位", options: locations.filter((l) => l.warehouseId === form.warehouseId).map((l) => ({ value: l.id, label: l.code || l.name })), onChange: (v) => update("locationId", v) }), /* @__PURE__ */ react_localized_default.createElement(Select, { label: "作业 SKU", required: true, value: form.sku, empty: "请选择", options: products.filter((p) => !p.archivedAt || p.sku === form.sku).map((p) => ({ value: p.sku, label: `${p.sku} · ${p.name}` })), onChange: (v) => update("sku", v) }), /* @__PURE__ */ react_localized_default.createElement(Input, { label: "作业店铺ID", value: form.storeId, onChange: (v) => update("storeId", v) }), /* @__PURE__ */ react_localized_default.createElement(Input, { label: "作业批次", value: form.batch, onChange: (v) => update("batch", v) }), /* @__PURE__ */ react_localized_default.createElement(Input, { label: "单据类型", value: form.type, onChange: (v) => update("type", v) }), kind === "stocktake" ? /* @__PURE__ */ react_localized_default.createElement(react_localized_default.Fragment, null, /* @__PURE__ */ react_localized_default.createElement(Input, { label: "实盘数量", required: true, type: "number", min: "0", step: "1", value: form.actual, onChange: (v) => update("actual", number(v)) }), /* @__PURE__ */ react_localized_default.createElement("p", null, "当前账面数量 ", book, "，开始盘点时保存范围快照。")) : /* @__PURE__ */ react_localized_default.createElement(react_localized_default.Fragment, null, /* @__PURE__ */ react_localized_default.createElement(Input, { label: "作业数量", required: true, type: "number", min: "1", step: "1", value: form.quantity, onChange: (v) => update("quantity", number(v)) }), /* @__PURE__ */ react_localized_default.createElement(Input, { label: "次品数量", type: "number", min: "0", step: "1", value: form.defective, onChange: (v) => update("defective", number(v)) }), kind !== "outbound" && /* @__PURE__ */ react_localized_default.createElement(Input, { label: "待检数量", type: "number", min: "0", step: "1", value: form.pendingQuality, onChange: (v) => update("pendingQuality", number(v)) })), /* @__PURE__ */ react_localized_default.createElement(Select, { label: "关联采购单", required: kind === "receipts", value: form.purchaseId, empty: kind === "receipts" ? "请选择采购单" : "不关联采购", options: (business.purchases || []).filter((p) => p.warehouseId === form.warehouseId && p.status !== "已作废").map((p) => ({ value: p.id, label: p.number || p.id })), onChange: (v) => update("purchaseId", v) }), /* @__PURE__ */ react_localized_default.createElement(Input, { label: "操作人", value: form.operator, onChange: (v) => update("operator", v) }), /* @__PURE__ */ react_localized_default.createElement(Check, { label: "作业加急", checked: form.urgent, onChange: (v) => update("urgent", v) }), /* @__PURE__ */ react_localized_default.createElement(Field, { label: "单据备注", wide: true }, /* @__PURE__ */ react_localized_default.createElement("textarea", { "aria-label": "单据备注", value: form.note || "", onChange: (e) => update("note", e.target.value) })), /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-form-footer" }, /* @__PURE__ */ react_localized_default.createElement(Button, { primary: true, type: "submit" }, record2 ? "保存单据修改" : "保存待提交单据")));
  if (!route.endsWith("-detail") && (draft.editor || form.purchaseId)) return /* @__PURE__ */ react_localized_default.createElement(Card, { title: `新增${cfg.title}`, actions: /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => {
    setDraft({});
    go(kind);
  } }, "取消新增") }, editor);
  const navigation = /* @__PURE__ */ react_localized_default.createElement(react_localized_default.Fragment, null, /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => go("movement-home") }, "返回出入库工作台"), /* @__PURE__ */ react_localized_default.createElement(Tabs, { active: kind, items: Object.entries(movementConfig).map(([k, c]) => [k, c.title]), onChange: (k) => go(k) }));
  return /* @__PURE__ */ react_localized_default.createElement(react_localized_default.Fragment, null, route.endsWith("-detail") ? record2 ? /* @__PURE__ */ react_localized_default.createElement(react_localized_default.Fragment, null, /* @__PURE__ */ react_localized_default.createElement(Card, { title: `${cfg.title} · ${record2.number || record2.id}`, sourceTitle: true, actions: /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-toolbar" }, /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => go(kind) }, "返回单据列表"), /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => setTool("print") }, "打印单据")) }, /* @__PURE__ */ react_localized_default.createElement(Badge, null, record2.status), /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-reference-steps" }, [cfg.initial, cfg.ready, cfg.done].map((s) => /* @__PURE__ */ react_localized_default.createElement("div", { key: s }, /* @__PURE__ */ react_localized_default.createElement("b", null, s)))), /* @__PURE__ */ react_localized_default.createElement(Details, { rows: [["单据号", record2.number || record2.id], ["单据类型", record2.type || cfg.title], ["仓库", lookup(warehouses, record2.warehouseId)], ["仓位", lookup(locations, record2.locationId)], ["SKU", record2.sku], ["批次", record2.batch], ["店铺", record2.storeId], ["关联采购单", record2.purchaseId], ["创建人", record2.operator], ["创建时间", record2.createdAt || record2.created], ["备注", record2.note]] }), /* @__PURE__ */ react_localized_default.createElement(Kpis, { items: amounts(record2) }), /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-toolbar" }, rowActions(record2), !done(record2) && /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => set("editor", !draft.editor) }, "编辑商品明细"), record2.purchaseId && /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => go({ module: "procurement", route: "purchase-detail", entity: record2.purchaseId }) }, "关联采购单"), record2.locationId && /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => go("location-detail", record2.locationId) }, "查看仓位")), draft.editor && !done(record2) && editor, /* @__PURE__ */ react_localized_default.createElement("p", { className: "derp-hint" }, "收货不增加在库；入库 / 出库 / 盘点在确认时原子更新库存和流水，重复确认不重复记账。"), /* @__PURE__ */ react_localized_default.createElement(Card, { title: "作业记录" }, /* @__PURE__ */ react_localized_default.createElement(Table, { label: "作业记录", rows: record2.events || [], columns: [{ key: "time", label: "时间" }, { key: "action", label: "操作" }, { key: "from", label: "原状态" }, { key: "to", label: "新状态" }, { key: "operator", label: "操作人" }] }))), /* @__PURE__ */ react_localized_default.createElement(Card, { title: "单据库存流水" }, /* @__PURE__ */ react_localized_default.createElement(LedgerTable, { rows: (business.ledger || []).filter((l) => l.movementId === record2.id), ...{ go, scope, business } }))) : /* @__PURE__ */ react_localized_default.createElement(Empty, null, "未找到该单据") : /* @__PURE__ */ react_localized_default.createElement(Card, { title: cfg.title, actions: /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-toolbar" }, /* @__PURE__ */ react_localized_default.createElement(Button, { primary: true, onClick: () => set("editor", !draft.editor) }, `新增${cfg.title}`), /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => exportRows(list, cfg.title + ".csv") }, "导出单据")) }, navigation, /* @__PURE__ */ react_localized_default.createElement(Tabs, { active: draft.status || "", items: [.../* @__PURE__ */ new Set(["", cfg.initial, cfg.ready, cfg.done, cfg.cancel, "已作废"])].map((s) => [s, s || "全部"]), onChange: (v) => set("status", v) }), /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-filterbar" }, /* @__PURE__ */ react_localized_default.createElement(Select, { label: "单据仓库筛选", value: draft.warehouseId, options: warehouses.map((w) => ({ value: w.id, label: w.name })), onChange: (v) => set("warehouseId", v) }), /* @__PURE__ */ react_localized_default.createElement(Select, { label: "单据类型筛选", value: draft.type, options: [...new Set(records.filter((r) => r.kind === kind).map((r) => r.type).filter(Boolean))], onChange: (v) => set("type", v) }), /* @__PURE__ */ react_localized_default.createElement(Input, { label: "单据开始日期", type: "date", value: draft.from, onChange: (v) => set("from", v) }), /* @__PURE__ */ react_localized_default.createElement(Input, { label: "单据结束日期", type: "date", value: draft.to, onChange: (v) => set("to", v) }), /* @__PURE__ */ react_localized_default.createElement(Input, { label: "搜索当前列表", value: draft.query, onChange: (v) => set("query", v) }), /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => setDraft({}) }, "重置")), (draft.editor || form.purchaseId) && editor, /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-bulk" }, /* @__PURE__ */ react_localized_default.createElement("span", null, "已选 ", chosen.length, " 笔"), /* @__PURE__ */ react_localized_default.createElement(Button, { disabled: !chosen.length, onClick: () => openAction(chosen) }, "批量操作"), /* @__PURE__ */ react_localized_default.createElement(Button, { disabled: !chosen.length, onClick: () => setTool("print") }, "打印单据")), error && tool !== "action" && /* @__PURE__ */ react_localized_default.createElement(ErrorBox, { error: { message: error }, onClose: () => setError("") }), /* @__PURE__ */ react_localized_default.createElement(Table, { label: `${cfg.title}列表`, rows: list, selection: draft.selected || [], onSelection: (selected) => setDraft({ ...draft, selected }), page: draft.page || 1, onPage: (page) => setDraft({ ...draft, page }), columns: [{ key: "number", label: kind === "stocktake" ? "盘点单号" : "单号 / 类型", render: (r) => /* @__PURE__ */ react_localized_default.createElement(react_localized_default.Fragment, null, /* @__PURE__ */ react_localized_default.createElement(Button, { source: true, onClick: () => go(kind + "-detail", r.id) }, r.number || r.id), /* @__PURE__ */ react_localized_default.createElement("small", null, r.type || cfg.title), r.urgent && /* @__PURE__ */ react_localized_default.createElement(Badge, null, "加急")) }, { key: "warehouseId", label: "仓库 / 店铺", render: (r) => /* @__PURE__ */ react_localized_default.createElement(react_localized_default.Fragment, null, lookup(warehouses, r.warehouseId), /* @__PURE__ */ react_localized_default.createElement("small", null, r.storeId || "—")) }, { key: "sku", label: "品名 / SKU", render: (r) => /* @__PURE__ */ react_localized_default.createElement(react_localized_default.Fragment, null, products.find((p) => p.sku === r.sku)?.name, /* @__PURE__ */ react_localized_default.createElement("small", null, r.sku)) }, ...amounts({}).map(([label], i) => ({ key: "amount" + i, label, render: (r) => fmt(amounts(r)[i][1]) })), { key: "operator", label: kind === "stocktake" ? "盘点人" : "操作人" }, { key: "status", label: "状态", render: (r) => /* @__PURE__ */ react_localized_default.createElement(Badge, null, r.status) }, { key: "createdAt", label: "创建时间" }, { key: "action", label: "操作", render: (r) => /* @__PURE__ */ react_localized_default.createElement(react_localized_default.Fragment, null, /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => go(kind + "-detail", r.id) }, "详情"), rowActions(r)) }] })), tool === "print" && /* @__PURE__ */ react_localized_default.createElement(PrintReport, { title: cfg.title + "打印", rows: reportRows, onClose: () => setTool(null) }), " ", tool === "action" && /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-product-overlay" }, /* @__PURE__ */ react_localized_default.createElement("section", { className: "derp-card derp-product-dialog", role: "dialog", "aria-label": "确认作业操作", "aria-modal": "true" }, /* @__PURE__ */ react_localized_default.createElement("h2", null, actionRows ? labels[action] : "批量操作", " · ", cfg.title), /* @__PURE__ */ react_localized_default.createElement("p", null, "本次处理 ", operating.length, " 笔单据，全部校验后一次保存。"), !actionRows && /* @__PURE__ */ react_localized_default.createElement(Select, { label: "作业操作", value: action, empty: "请选择", options: availableMovementActions(operating).map((value2) => ({ value: value2, label: labels[value2] })), onChange: setAction }), " ", action === "void" && /* @__PURE__ */ react_localized_default.createElement("p", { className: "derp-hint" }, "仅将单据标记为已作废并保留历史。已发生的库存、流水、收货、付款及关联单据保持原值，不自动退货、退款或冲销库存。"), error && /* @__PURE__ */ react_localized_default.createElement(ErrorBox, { error: { message: error }, onClose: () => setError("") }), /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-toolbar" }, /* @__PURE__ */ react_localized_default.createElement(Button, { disabled: busy, onClick: () => setTool(null) }, "取消"), /* @__PURE__ */ react_localized_default.createElement(Button, { primary: true, disabled: busy || !action || !availableMovementActions(operating).includes(action), onClick: execute }, "确认作业操作")))));
}

// src/client/Warehouses.jsx
function WarehousesPage(props) {
  if (props.module === "inventory") return /* @__PURE__ */ react_localized_default.createElement(InventoryPage, { ...props });
  if (["locations", "location-detail"].includes(props.route)) return /* @__PURE__ */ react_localized_default.createElement(LocationsPage, { ...props });
  if (["warehouses", "warehouse-home", "warehouse-detail", "warehouse-ledger"].includes(props.route)) return /* @__PURE__ */ react_localized_default.createElement(WarehouseCatalog, { ...props });
  return /* @__PURE__ */ react_localized_default.createElement(MovementPage, { ...props });
}

// src/shared/orders.mjs
var feeFields = [["goodsCost", "商品成本"], ["platformFee", "平台费用"], ["fulfilmentFee", "配送费用"], ["headFreight", "头程费用"], ["marketing", "营销费用"], ["afterSales", "售后成本"], ["tax", "税费"], ["otherFee", "其他费用"]];
var orderStatuses = ["待付款", "待发货", "已发货", "已完成", "售后中", "已取消"];
var orderStatus = (o) => ({ Pending: "待付款", PendingAvailability: "待付款", Unshipped: "待发货", PartiallyShipped: "待发货", Shipped: "已发货", Delivered: "已完成", Completed: "已完成", Canceled: "已取消", Cancelled: "已取消" })[o.status] || o.status || "未知状态";
var fulfilmentType = (o) => /^(FBA|AFN|Amazon|平台发货)$/i.test(o.fulfilment || o.fulfillment || o.fulfilmentCode || "") ? "FBA" : /^(FBM|MFN|Merchant|自发货)$/i.test(o.fulfilment || o.fulfillment || o.fulfilmentCode || "") ? "FBM" : o.fulfilment || "未知";
function localShippingAllowed(o) {
  return fulfilmentType(o) === "FBM" && !["待付款", "已取消"].includes(orderStatus(o)) && o.paymentStatus !== "未付款";
}
var known = (v) => v !== null && v !== void 0 && v !== "" && Number.isFinite(Number(v));
var round = (n) => Math.round((n + Number.EPSILON) * 100) / 100;
function orderAmounts(order, local = {}) {
  const amounts = (order.items || []).map((i) => known(i.price) && known(i.qty ?? i.quantity) ? Number(i.price) * Number(i.qty ?? i.quantity) : null), goods = order.itemSubtotal ?? (amounts.length && amounts.every(known) ? round(amounts.reduce((n, v) => n + v, 0)) : null), total = order.total ?? order.amount ?? order.orderTotal ?? null, feeInput = { ...order.fees || {}, ...local.fees || {} }, fees = feeFields.every(([k]) => known(feeInput[k])) ? round(feeFields.reduce((n, [k]) => n + Number(feeInput[k]), 0)) : null, tax = order.tax ?? local.taxCollected ?? null, refund = order.refund ?? local.refund ?? null, netRevenue = known(total) && known(tax) && known(refund) ? round(Number(total) - Number(tax) - Number(refund)) : null, profit = known(netRevenue) && known(fees) ? round(netRevenue - fees) : null;
  return { goods, total, fees, netRevenue, profit, margin: known(profit) && netRevenue > 0 ? round(profit / netRevenue * 100) : null, tax, refund };
}
function orderRows(b, cache) {
  return platformRows(cache, "orders").map((o) => {
    const local = (b.notes || []).find((n) => n.resource === "orders" && n.storeId === o.storeId && n.sourceId === o.id) || {}, items = (o.items || []).map((i) => {
      const pair = pairFor(b.pairs, { ...i, storeId: o.storeId }), p = (b.products || []).find((p2) => p2.id === pair?.productId || p2.sku === pair?.sku);
      return { ...i, msku: i.msku || i.sellerSku || i.sku, localSku: pair?.sku || p?.sku || "", localProduct: p, name: i.name || p?.name || i.sku };
    });
    return { ...o, items, local, statusLabel: orderStatus(o), fulfilmentLabel: fulfilmentType(o), amounts: orderAmounts(o, local), rowId: JSON.stringify([o.storeId, o.id]) };
  });
}
function filterOrderRows(rows, f = {}) {
  const q = String(f.query || "").trim().toLowerCase();
  return rows.filter((o) => (!f.storeId || o.storeId === f.storeId) && (!f.status || o.statusLabel === f.status || o.status === f.status) && (!f.fulfilment || o.fulfilmentLabel === f.fulfilment) && (!f.type || o.type === f.type) && (!f.mark || o.local.mark === f.mark) && (!f.from || localDate(o.ordered || o.createdAt) >= f.from) && (!f.to || !!(o.ordered || o.createdAt) && localDate(o.ordered || o.createdAt) <= f.to) && (!q || (f.queryField === "orderId" ? [o.orderId, o.internalId] : f.queryField === "recipient" ? [o.recipient?.name] : f.queryField === "sku" ? o.items.map((i) => i.localSku) : f.queryField === "msku" ? o.items.map((i) => i.msku) : f.queryField === "name" ? o.items.map((i) => i.name) : [o.orderId, o.internalId, o.recipient?.name, ...o.items.flatMap((i) => [i.name, i.localSku, i.msku, i.asin])]).some((v) => String(v || "").toLowerCase().includes(q))));
}

// src/client/OrdersPage.jsx
function OrdersPage({ route, entity, business, cache, mutate, call, go, draft, setDraft }) {
  const rows = orderRows(business, cache), record2 = rows.find((r) => r.storeId === entity?.storeId && r.id === entity?.id), set = (k, v) => setDraft({ ...draft, [k]: v, selected: [], page: 1 }), stores = Object.values(cache.stores || {}).map((s) => ({ value: s.id, label: s.name || s.id })), target = (r) => ({ storeId: r.storeId, id: r.id }), banner = /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-source-banner" }, /* @__PURE__ */ react_localized_default.createElement("span", null, "Amazon · 美国站 · 平台只读缓存，本地资料独立保存"), /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => go({ module: "settings", route: "connection" }) }, "连接与同步")), items = (order) => /* @__PURE__ */ react_localized_default.createElement(Table, { label: "订单商品明细", rows: order.items, columns: [{ key: "name", label: "商品信息", render: (i) => /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-reference-product" }, /* @__PURE__ */ react_localized_default.createElement(Thumbnail, { product: i.localProduct || i }), /* @__PURE__ */ react_localized_default.createElement("span", null, i.name, /* @__PURE__ */ react_localized_default.createElement("small", null, i.localSku || "未配对"))) }, { key: "msku", label: "平台 SKU" }, { key: "asin", label: "ASIN" }, { key: "qty", label: "数量", render: (i) => i.qty ?? i.quantity }, { key: "price", label: "单价", render: (i) => money(i.price, order.currency) }, { key: "action", label: "关联产品", render: (i) => /* @__PURE__ */ react_localized_default.createElement(Button, { disabled: !i.localProduct, onClick: () => go({ module: "products", route: "product-detail", entity: i.localProduct?.id }) }, "产品档案") }] });
  if (route === "orders") {
    const filtered = filterOrderRows(rows, draft), chosen = filtered.filter((r) => (draft.selected || []).includes(r.rowId)), one = chosen[0], sums = filtered.reduce((m, r) => {
      const c = r.currency || "USD";
      m[c] ??= { sum: 0, unknown: 0 };
      if (r.amounts.total == null) m[c].unknown++;
      else m[c].sum += r.amounts.total;
      return m;
    }, {});
    return /* @__PURE__ */ react_localized_default.createElement(react_localized_default.Fragment, null, banner, /* @__PURE__ */ react_localized_default.createElement(Kpis, { items: [["销售订单", rows.length || null], ["待发货", rows.filter((r) => r.statusLabel === "待发货").length], ["已发货 / 已完成", rows.filter((r) => ["已发货", "已完成"].includes(r.statusLabel)).length], ["售后跟进", rows.filter((r) => r.statusLabel === "售后中").length], ["自发货 / 平台发货", `${rows.filter((r) => r.fulfilmentLabel === "FBM").length} / ${rows.filter((r) => r.fulfilmentLabel === "FBA").length}`]] }), /* @__PURE__ */ react_localized_default.createElement(Card, { title: "销售订单", actions: /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-toolbar" }, /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: async () => {
      if (draft.storeId && call) await call("sync", { resource: "orders", storeId: draft.storeId }).catch(() => {
      });
      else go({ module: "settings", route: "connection" });
    } }, "同步订单"), /* @__PURE__ */ react_localized_default.createElement(Button, { primary: true, onClick: () => exportRows(filtered.map((r) => ({ 店铺: r.store, 平台单号: r.orderId, 状态: r.statusLabel, 币种: r.currency, 订单金额: r.amounts.total, 预计利润: r.amounts.profit, 本地备注: r.local.note, 标记: r.local.mark })), "销售订单.csv") }, "导出订单")) }, /* @__PURE__ */ react_localized_default.createElement(Tabs, { active: draft.status || "", items: ["", ...orderStatuses].map((s) => [s, `${s || "全部"} ${s ? rows.filter((r) => r.statusLabel === s).length : rows.length}`]), onChange: (v) => set("status", v) }), /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-filterbar" }, /* @__PURE__ */ react_localized_default.createElement(Select, { label: "平台", value: draft.platform, options: ["Amazon"], onChange: (v) => set("platform", v) }), /* @__PURE__ */ react_localized_default.createElement(Select, { label: "站点", value: draft.site, options: ["美国站"], onChange: (v) => set("site", v) }), /* @__PURE__ */ react_localized_default.createElement(Select, { label: "店铺", value: draft.storeId, options: stores, onChange: (v) => set("storeId", v) }), /* @__PURE__ */ react_localized_default.createElement(Select, { label: "发货类型", value: draft.fulfilment, options: [{ value: "FBM", label: "自发货 / FBM" }, { value: "FBA", label: "平台发货 / FBA" }], onChange: (v) => set("fulfilment", v) }), /* @__PURE__ */ react_localized_default.createElement(Select, { label: "订单类型", value: draft.type, options: ["普通订单", "换货订单", "补发订单"], onChange: (v) => set("type", v) }), /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => setDraft({ ...draft, more: !draft.more }) }, "更多筛选"), /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => setDraft({}) }, "重置")), /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-filterbar" }, /* @__PURE__ */ react_localized_default.createElement(Input, { label: "订单开始日期", type: "date", value: draft.from, max: draft.to, onChange: (v) => set("from", v) }), /* @__PURE__ */ react_localized_default.createElement(Input, { label: "订单结束日期", type: "date", value: draft.to, min: draft.from, onChange: (v) => set("to", v) }), /* @__PURE__ */ react_localized_default.createElement(Select, { label: "订单搜索字段", value: draft.queryField, options: [{ value: "orderId", label: "订单单号" }, { value: "sku", label: "SKU" }, { value: "msku", label: "MSKU" }, { value: "name", label: "商品名称" }, { value: "recipient", label: "收件人" }], empty: "综合搜索", onChange: (v) => set("queryField", v) }), /* @__PURE__ */ react_localized_default.createElement(Input, { label: "搜索销售订单", value: draft.query, onChange: (v) => set("query", v) }), draft.more && /* @__PURE__ */ react_localized_default.createElement(Select, { label: "订单标记筛选", value: draft.mark, options: ["无标记", "重点关注", "优先发货", "售后跟进"], onChange: (v) => set("mark", v) })), /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-bulk" }, /* @__PURE__ */ react_localized_default.createElement("span", null, "已选 ", chosen.length, " 笔"), /* @__PURE__ */ react_localized_default.createElement(Button, { disabled: chosen.length !== 1, onClick: () => go("order-notes", target(one)) }, "标记"), /* @__PURE__ */ react_localized_default.createElement(Button, { disabled: chosen.length !== 1, onClick: () => go("order-fees", target(one)) }, "订单费用"), /* @__PURE__ */ react_localized_default.createElement(Button, { disabled: chosen.length !== 1, onClick: () => go("order-notes", target(one)) }, "添加备注")), /* @__PURE__ */ react_localized_default.createElement(Table, { label: "销售订单列表", rows: filtered.map((r) => ({ ...r, id: r.rowId, sourceId: r.id })), selection: chosen.map((r) => r.rowId), onSelection: (selected) => setDraft({ ...draft, selected }), page: draft.page || 1, onPage: (page) => setDraft({ ...draft, page }), columns: [{ key: "orderId", label: "平台单号", render: (r) => /* @__PURE__ */ react_localized_default.createElement(react_localized_default.Fragment, null, /* @__PURE__ */ react_localized_default.createElement(Button, { source: true, onClick: () => go("order-detail", { storeId: r.storeId, id: r.sourceId }) }, r.orderId || r.sourceId), /* @__PURE__ */ react_localized_default.createElement("small", null, r.internalId), /* @__PURE__ */ react_localized_default.createElement(Badge, null, r.statusLabel), r.local.mark && /* @__PURE__ */ react_localized_default.createElement(Badge, null, r.local.mark)) }, { key: "store", label: "店铺 / 平台", render: (r) => /* @__PURE__ */ react_localized_default.createElement(react_localized_default.Fragment, null, r.store, /* @__PURE__ */ react_localized_default.createElement("small", null, "Amazon · US · ", r.fulfilmentLabel)) }, { key: "items", label: "商品信息 / 品名 / SKU", render: (r) => r.items.map((i, n) => /* @__PURE__ */ react_localized_default.createElement("div", { key: n }, i.name, /* @__PURE__ */ react_localized_default.createElement("small", null, i.localSku || i.msku, " × ", i.qty ?? i.quantity))) }, { key: "total", label: "订单金额 / 利润", render: (r) => /* @__PURE__ */ react_localized_default.createElement(react_localized_default.Fragment, null, money(r.amounts.total, r.currency), /* @__PURE__ */ react_localized_default.createElement("small", null, "预计利润 ", money(r.amounts.profit, r.currency))) }, { key: "ordered", label: "时间", render: (r) => /* @__PURE__ */ react_localized_default.createElement(react_localized_default.Fragment, null, r.ordered, /* @__PURE__ */ react_localized_default.createElement("small", null, "发货 ", r.shipped || "—")) }, { key: "recipient", label: "收件信息", render: (r) => /* @__PURE__ */ react_localized_default.createElement(react_localized_default.Fragment, null, r.recipient?.name || "—", /* @__PURE__ */ react_localized_default.createElement("small", null, [r.recipient?.country, r.recipient?.city, r.recipient?.postal].filter(Boolean).join(" / "))) }, { key: "note", label: "买家留言 / 备注", render: (r) => /* @__PURE__ */ react_localized_default.createElement(react_localized_default.Fragment, null, r.buyerMessage || "—", /* @__PURE__ */ react_localized_default.createElement("small", null, r.local.note || "—")) }, { key: "action", label: "操作", render: (r) => /* @__PURE__ */ react_localized_default.createElement(react_localized_default.Fragment, null, /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => go("order-detail", { storeId: r.storeId, id: r.sourceId }) }, "详情"), /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => go("order-shipping", { storeId: r.storeId, id: r.sourceId }) }, "物流")) }] }), /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-toolbar" }, Object.entries(sums).map(([c, v]) => /* @__PURE__ */ react_localized_default.createElement("b", { key: c }, "筛选订单金额 ", v.unknown ? "暂无数据（部分金额缺失）" : money(Math.round(v.sum * 100) / 100, c))))));
  }
  if (!record2) return /* @__PURE__ */ react_localized_default.createElement(Empty, { action: /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => go("orders") }, "返回销售订单") }, "未找到此店铺的订单缓存");
  const form = draft.form || record2.local || {}, update = (k, v) => setDraft((d) => ({ ...d, form: { ...d.form || record2.local, [k]: v } })), a = orderAmounts(record2, form), save = async () => {
    if (await mutate({ type: "saveOrderLocal", record: { ...form, id: record2.local.id || uid("ORDERNOTE"), resource: "orders", storeId: record2.storeId, sourceId: record2.id } })) setDraft({});
  }, shipping = { carrier: record2.carrier || "", tracking: record2.tracking || "", ...record2.local.shipping, ...form.shipping }, history = [...record2.events || [], ...record2.local.events || []].map((e, i) => Array.isArray(e) ? { id: String(i), time: e[0], title: e[1], operator: e[2], description: e[3] } : { ...e, id: e.id || String(i) }), hist = /* @__PURE__ */ react_localized_default.createElement(Table, { label: "订单操作记录", rows: history, columns: [{ key: "time", label: "时间" }, { key: "title", label: "记录" }, { key: "operator", label: "操作人" }, { key: "description", label: "说明" }] });
  return /* @__PURE__ */ react_localized_default.createElement(react_localized_default.Fragment, null, banner, /* @__PURE__ */ react_localized_default.createElement(Card, { title: `订单 ${record2.orderId || record2.id}`, sourceTitle: true, actions: /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => go("orders") }, "返回销售订单") }, /* @__PURE__ */ react_localized_default.createElement(Tabs, { active: route, items: [["order-detail", "订单详情"], ["order-fees", "订单费用"], ["order-shipping", "收货与物流"], ["order-notes", "备注与标记"]], onChange: (r) => go(r, target(record2)) }), /* @__PURE__ */ react_localized_default.createElement(Kpis, { items: [["订单金额", money(record2.amounts.total, record2.currency)], ["订单状态", record2.statusLabel], ["店铺", record2.store], ["发货类型", record2.fulfilmentLabel]] }), route === "order-detail" && /* @__PURE__ */ react_localized_default.createElement(react_localized_default.Fragment, null, /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-reference-steps" }, [["下单", record2.ordered], ["付款", record2.paid], ["发货", record2.shipped], ["完成", record2.completed]].map(([label, date]) => /* @__PURE__ */ react_localized_default.createElement("div", { key: label }, /* @__PURE__ */ react_localized_default.createElement("b", null, label), /* @__PURE__ */ react_localized_default.createElement("small", null, date || "暂无数据")))), /* @__PURE__ */ react_localized_default.createElement(Tabs, { active: draft.tab || "overview", items: [["overview", "订单概览"], ["items", "商品明细"], ["history", "操作记录"]], onChange: (v) => setDraft({ ...draft, tab: v }) }), draft.tab === "history" ? hist : /* @__PURE__ */ react_localized_default.createElement(react_localized_default.Fragment, null, /* @__PURE__ */ react_localized_default.createElement(Details, { rows: [["平台单号", record2.orderId], ["店铺", record2.store], ["站点 / 币种", `US / ${record2.currency || "USD"}`], ["发货类型", record2.fulfilmentLabel], ["订单类型", record2.type], ["付款状态", record2.paymentStatus], ["订购时间", record2.ordered], ["最晚发货时间", record2.due], ["最近同步", cache.stores?.[record2.storeId]?.resources?.orders?.lastSuccess], ["买家留言", record2.buyerMessage], ["本地备注", record2.local.note]] }), items(record2), draft.tab === "items" ? /* @__PURE__ */ react_localized_default.createElement(Details, { rows: [["商品金额", money(a.goods, record2.currency)], ["代收税额", money(a.tax, record2.currency)], ["退款", money(a.refund, record2.currency)], ["费用合计", money(a.fees, record2.currency)], ["预计利润", money(a.profit, record2.currency)], ["预计利润率", a.margin == null ? "暂无数据" : a.margin + "%"]] }) : /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-toolbar" }, /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => go("order-shipping", target(record2)) }, "查看完整收货与物流"), /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => go("order-notes", target(record2)) }, "管理备注与标记")))), route === "order-fees" && /* @__PURE__ */ react_localized_default.createElement("form", { onSubmit: async (e) => {
    e.preventDefault();
    await save();
  } }, /* @__PURE__ */ react_localized_default.createElement("p", { className: "derp-hint" }, "费用使用订单币种。费用、代收税额或退款不完整时利润保持暂无数据；本地核对值不改变平台金额。"), /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-reference-grid" }, /* @__PURE__ */ react_localized_default.createElement(Card, { title: "订单费用明细" }, /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-form" }, feeFields.map(([k, label]) => /* @__PURE__ */ react_localized_default.createElement(Input, { key: k, label, type: "number", min: "0", step: "0.01", value: form.fees?.[k], onChange: (v) => update("fees", { ...form.fees, [k]: number(v) }) })), /* @__PURE__ */ react_localized_default.createElement(Input, { label: "本地核对代收税额", disabled: record2.tax != null, type: "number", min: "0", step: "0.01", value: record2.tax ?? form.taxCollected, onChange: (v) => update("taxCollected", number(v)) }), /* @__PURE__ */ react_localized_default.createElement(Input, { label: "本地核对退款", disabled: record2.refund != null, type: "number", min: "0", step: "0.01", value: record2.refund ?? form.refund, onChange: (v) => update("refund", number(v)) }))), /* @__PURE__ */ react_localized_default.createElement(Card, { title: "金额与预计利润" }, /* @__PURE__ */ react_localized_default.createElement(Details, { rows: [["商品金额", money(a.goods, record2.currency)], ["订单金额", money(a.total, record2.currency)], ["代收税额", money(a.tax, record2.currency)], ["退款", money(a.refund, record2.currency)], ["净收入（不含税）", money(a.netRevenue, record2.currency)], ["费用合计", money(a.fees, record2.currency)], ["预计利润", money(a.profit, record2.currency)], ["预计利润率", a.margin == null ? "暂无数据" : a.margin + "%"]] }))), /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-toolbar" }, /* @__PURE__ */ react_localized_default.createElement(Button, { primary: true, type: "submit" }, "保存本地订单费用"), /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => setDraft({}) }, "恢复已保存费用"))), route === "order-shipping" && /* @__PURE__ */ react_localized_default.createElement(react_localized_default.Fragment, null, /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-reference-grid" }, /* @__PURE__ */ react_localized_default.createElement(Card, { title: "收件信息" }, /* @__PURE__ */ react_localized_default.createElement(Details, { rows: Object.entries({ 收货人: record2.recipient?.name, 联系电话: record2.recipient?.phone, 电子邮箱: record2.recipient?.email, 国家: record2.recipient?.country, "州 / 城市": [record2.recipient?.state, record2.recipient?.city].filter(Boolean).join(" / "), 邮编: record2.recipient?.postal, 地址: record2.recipient?.address, 买家留言: record2.buyerMessage }) })), /* @__PURE__ */ react_localized_default.createElement(Card, { title: record2.fulfilmentLabel === "FBA" ? "平台物流" : "发货信息" }, localShippingAllowed(record2) ? /* @__PURE__ */ react_localized_default.createElement("form", { className: "derp-form", onSubmit: async (e) => {
    e.preventDefault();
    await save();
  } }, /* @__PURE__ */ react_localized_default.createElement(Select, { label: "发货仓库", value: shipping.warehouseId, empty: "未指定", options: (business.warehouses || []).map((w) => ({ value: w.id, label: w.name })), onChange: (v) => update("shipping", { ...shipping, warehouseId: v }) }), /* @__PURE__ */ react_localized_default.createElement(Input, { label: "承运商", value: shipping.carrier ?? record2.carrier, onChange: (v) => update("shipping", { ...shipping, carrier: v }) }), /* @__PURE__ */ react_localized_default.createElement(Input, { label: "物流单号", required: true, maxLength: "120", value: shipping.tracking ?? record2.tracking, onChange: (v) => update("shipping", { ...shipping, tracking: v }) }), /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-form-footer" }, /* @__PURE__ */ react_localized_default.createElement(Button, { primary: true, type: "submit" }, "保存物流信息"))) : /* @__PURE__ */ react_localized_default.createElement(Details, { rows: [["承运商", record2.carrier], ["物流单号", record2.tracking], ["发货仓库", record2.warehouse]] }), /* @__PURE__ */ react_localized_default.createElement("p", { className: "derp-hint" }, "平台发货、未付款和已取消订单仅查看；本地回填不通知平台，也不扣减库存。"), /* @__PURE__ */ react_localized_default.createElement(Details, { rows: [["发货时间", record2.shipped], ["最晚发货时间", record2.due], ["配送状态", record2.deliveryStatus || record2.statusLabel]] }))), items(record2), hist), route === "order-notes" && /* @__PURE__ */ react_localized_default.createElement("form", { className: "derp-form", onSubmit: async (e) => {
    e.preventDefault();
    await save();
  } }, /* @__PURE__ */ react_localized_default.createElement(Select, { label: "订单标记", value: form.mark, options: ["无标记", "重点关注", "优先发货", "售后跟进"], empty: "无标记", onChange: (v) => update("mark", v) }), /* @__PURE__ */ react_localized_default.createElement(Field, { label: "本地备注", wide: true }, /* @__PURE__ */ react_localized_default.createElement("textarea", { "aria-label": "内部备注", maxLength: "2000", value: form.note || "", onChange: (e) => update("note", e.target.value) })), /* @__PURE__ */ react_localized_default.createElement("section", { className: "derp-field wide" }, /* @__PURE__ */ react_localized_default.createElement("h3", null, "买家留言"), /* @__PURE__ */ react_localized_default.createElement("blockquote", null, record2.buyerMessage || "暂无数据"), /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => setDraft({ ...draft, showTranslation: !draft.showTranslation }) }, draft.showTranslation ? "收起译文" : "查看译文 / 填写译文"), draft.showTranslation && /* @__PURE__ */ react_localized_default.createElement(react_localized_default.Fragment, null, /* @__PURE__ */ react_localized_default.createElement("p", { className: "derp-hint" }, "此处保存人工核对译文，不自动生成翻译。"), /* @__PURE__ */ react_localized_default.createElement("textarea", { "aria-label": "本地核对译文", value: form.translation || "", onChange: (e) => update("translation", e.target.value) }))), /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-form-footer" }, /* @__PURE__ */ react_localized_default.createElement(Button, { primary: true, type: "submit" }, "保存备注与标记")), hist)));
}

// src/shared/fba.mjs
var known2 = (v) => v != null && v !== "" && Number.isFinite(Number(v));
function fbaMetrics(r) {
  const available = r.available ?? r.fulfillable ?? null, reserved = r.reserved ?? null, unfulfillable = r.unfulfillable ?? null, total = [available, reserved, unfulfillable].every(known2) ? Number(available) + Number(reserved) + Number(unfulfillable) : r.quantity ?? r.total ?? null;
  return { total, available, reserved, unfulfillable, pending: r.pending ?? r.reservedCustomerOrders ?? null, transit: r.inbound ?? r.transit ?? r.inboundShipped ?? null };
}
function fbaRows(b, cache) {
  return platformRows(cache, "fba").map((r) => {
    const pair = pairFor(b.pairs, r), product = (b.products || []).find((p) => p.id === pair?.productId || p.sku === pair?.sku), local = (b.notes || []).find((n) => n.resource === "fba" && n.storeId === r.storeId && n.sourceId === r.id) || {}, metrics = fbaMetrics(r), unitCost = local.unitCost ?? product?.cost ?? null, costCurrency = local.unitCost != null ? local.costCurrency || "USD" : product?.currency || null, warning = metrics.available == null ? "暂无数据" : Number(metrics.available) === 0 ? "缺货" : local.safetyStock != null && Number(metrics.available) < Number(local.safetyStock) ? "低库存" : local.safetyStock == null ? "未设置" : "正常";
    return { ...r, ...metrics, local, product, localSku: pair?.sku || product?.sku || "", unitCost, costCurrency, stockCost: known2(metrics.total) && known2(unitCost) && ["CNY", "USD"].includes(costCurrency) ? Math.round(metrics.total * unitCost * 100) / 100 : null, warning, rowId: JSON.stringify([r.storeId, r.id]) };
  });
}
function filterFba(rows, f = {}) {
  const q = String(f.query || "").trim().toLowerCase();
  return rows.filter((r) => (!f.storeId || r.storeId === f.storeId) && (!f.hideZero || r.total !== 0) && (!f.warning || r.warning === f.warning) && (!q || [r.asin, r.sku, r.localSku, r.name, r.fnsku].some((v) => String(v || "").toLowerCase().includes(q))));
}
var sumKnown = (rows, key) => !rows.length || rows.some((r) => r[key] == null) ? null : rows.reduce((n, r) => n + Number(r[key]), 0);

// src/client/FbaPage.jsx
function FbaPage({ route, entity, business, cache, draft, setDraft, mutate, go }) {
  const rows = fbaRows(business, cache), filtered = filterFba(rows, draft), record2 = rows.find((r) => r.storeId === entity?.storeId && r.id === entity?.id), set = (k, v) => setDraft({ ...draft, [k]: v, page: 1 }), source = /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-source-banner" }, /* @__PURE__ */ react_localized_default.createElement("span", null, "Amazon FBA · 美国站只读缓存。平台在库与实体海外仓独立统计，在途不计入在库，待发货属于预留。"), /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => go({ module: "settings", route: "connection" }) }, "连接与同步")), metric = (r, k) => draft.view === "cost" ? r[k] == null || r.unitCost == null || !r.costCurrency ? "暂无数据" : money(Math.round(r[k] * r.unitCost * 100) / 100, r.costCurrency) : fmt(r[k]);
  if (route === "fba-inventory") return /* @__PURE__ */ react_localized_default.createElement(react_localized_default.Fragment, null, source, /* @__PURE__ */ react_localized_default.createElement(Card, { title: "FBA 库存明细", actions: /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => exportRows(filtered.map((r) => ({ 店铺: r.store, SKU: r.sku, 本地SKU: r.localSku, ASIN: r.asin, FNSKU: r.fnsku, 在库: r.total, 可售: r.available, 预留: r.reserved, 待发货: r.pending, 在途: r.transit, 不可售: r.unfulfillable, 单位成本: r.unitCost, 成本币种: r.costCurrency })), "FBA库存.csv") }, "导出当前结果") }, /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-filterbar" }, /* @__PURE__ */ react_localized_default.createElement(Select, { label: "店铺", value: draft.storeId, options: Object.values(cache.stores || {}).map((s) => ({ value: s.id, label: s.name || s.id })), onChange: (v) => set("storeId", v) }), /* @__PURE__ */ react_localized_default.createElement(Select, { label: "FBA站点", value: draft.site, options: ["美国站"], onChange: (v) => set("site", v) }), /* @__PURE__ */ react_localized_default.createElement(Input, { label: "搜索 SKU 或 ASIN", value: draft.query, placeholder: "SKU / ASIN / 商品名称", onChange: (v) => set("query", v) }), /* @__PURE__ */ react_localized_default.createElement(Select, { label: "FBA库存状态", value: draft.warning, options: ["正常", "缺货", "低库存", "未设置"], onChange: (v) => set("warning", v) }), /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => setDraft({}) }, "重置")), /* @__PURE__ */ react_localized_default.createElement(Kpis, { items: [["FBA在库总量", fmt(sumKnown(filtered, "total"))], ["可售", fmt(sumKnown(filtered, "available"))], ["预留", fmt(sumKnown(filtered, "reserved"))], ["待发货（含在预留）", fmt(sumKnown(filtered, "pending"))], ["在途 / 补货中", fmt(sumKnown(filtered, "transit"))]] }), /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-toolbar" }, /* @__PURE__ */ react_localized_default.createElement(Check, { label: "隐藏零在库", checked: draft.hideZero, onChange: (v) => set("hideZero", v) }), /* @__PURE__ */ react_localized_default.createElement(Button, { primary: draft.view !== "cost", onClick: () => set("view", "quantity") }, "数量"), /* @__PURE__ */ react_localized_default.createElement(Button, { primary: draft.view === "cost", onClick: () => set("view", "cost") }, "成本")), /* @__PURE__ */ react_localized_default.createElement(Table, { label: "FBA 库存明细", rows: filtered.map((r) => ({ ...r, id: r.rowId, sourceId: r.id })), page: draft.page || 1, onPage: (page) => setDraft({ ...draft, page }), columns: [{ key: "name", label: "商品 / SKU", render: (r) => /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-reference-product" }, /* @__PURE__ */ react_localized_default.createElement(Thumbnail, { product: r.product || r }), /* @__PURE__ */ react_localized_default.createElement("span", null, r.name || r.product?.name || r.sku, /* @__PURE__ */ react_localized_default.createElement("small", null, r.localSku || r.sku))) }, { key: "asin", label: "ASIN / FNSKU", render: (r) => /* @__PURE__ */ react_localized_default.createElement(react_localized_default.Fragment, null, /* @__PURE__ */ react_localized_default.createElement(Button, { source: true, onClick: () => go("fba-detail", { storeId: r.storeId, id: r.sourceId }) }, r.asin || r.sourceId), /* @__PURE__ */ react_localized_default.createElement("small", null, r.fnsku || "—")) }, { key: "store", label: "店铺 / 站点", render: (r) => /* @__PURE__ */ react_localized_default.createElement(react_localized_default.Fragment, null, r.store, /* @__PURE__ */ react_localized_default.createElement("small", null, "Amazon · US")) }, ...["total", "available", "reserved", "pending", "transit", "unfulfillable"].map((key, i) => ({ key, label: ["在库总量", "可售", "预留", "待发货", "在途", "不可售"][i], render: (r) => metric(r, key) })), { key: "warning", label: "库存状态", render: (r) => /* @__PURE__ */ react_localized_default.createElement(Badge, null, r.warning) }, { key: "action", label: "操作", render: (r) => /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => go("fba-detail", { storeId: r.storeId, id: r.sourceId }) }, "详情") }] }), /* @__PURE__ */ react_localized_default.createElement("p", { className: "derp-hint" }, "在库优先按可售 + 预留 + 不可售计算；缺项时只显示来源提供的报告总量，缺失数量或成本不补零。成本按每行维护币种展示，不混币种合计。")));
  if (!record2) return /* @__PURE__ */ react_localized_default.createElement(Empty, { action: /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => go("fba-inventory") }, "返回 FBA 库存") }, "未找到 FBA 商品缓存");
  const form = draft.form || record2.local || {}, update = (k, v) => setDraft((d) => ({ ...d, form: { ...d.form || record2.local, [k]: v } })), physical = () => go({ module: "inventory", route: "sku-detail", scope: "overseas", entity: record2.localSku }), unitCost = form.unitCost ?? (record2.costCurrency ? record2.unitCost : null), currency = form.costCurrency || record2.costCurrency || "USD";
  return /* @__PURE__ */ react_localized_default.createElement(react_localized_default.Fragment, null, source, /* @__PURE__ */ react_localized_default.createElement(Card, { title: `FBA 商品 · ${record2.asin || record2.id}`, sourceTitle: true, actions: /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-toolbar" }, /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => go("fba-inventory") }, "返回 FBA 库存"), /* @__PURE__ */ react_localized_default.createElement(Button, { disabled: !record2.localSku, onClick: physical }, "查看海外仓 SKU 库存"), /* @__PURE__ */ react_localized_default.createElement(Button, { disabled: !record2.product, onClick: () => go({ module: "products", route: "product-detail", entity: record2.product?.id }) }, "产品档案")) }, /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-reference-product" }, /* @__PURE__ */ react_localized_default.createElement(Thumbnail, { product: record2.product || record2 }), /* @__PURE__ */ react_localized_default.createElement("h2", null, record2.name || record2.product?.name || record2.sku), /* @__PURE__ */ react_localized_default.createElement(Badge, null, record2.warning)), /* @__PURE__ */ react_localized_default.createElement(Details, { rows: [["店铺", record2.store], ["ASIN", record2.asin], ["平台 SKU", record2.sku], ["FNSKU", record2.fnsku], ["本地 SKU", record2.localSku], ["FBA仓储中心", record2.fc], ["负责人", record2.product?.owner], ["最后同步", cache.stores?.[record2.storeId]?.resources?.fba?.lastSuccess]] }), /* @__PURE__ */ react_localized_default.createElement(Kpis, { items: [["FBA在库总量", fmt(record2.total)], ["可售", fmt(record2.available)], ["预留", fmt(record2.reserved)], ["待发货", fmt(record2.pending)], ["在途", fmt(record2.transit)], ["不可售", fmt(record2.unfulfillable)]] }), /* @__PURE__ */ react_localized_default.createElement(Tabs, { active: draft.tab || "distribution", items: [["distribution", "库存分布"], ["cost", "成本信息"]], onChange: (v) => setDraft({ ...draft, tab: v }) }), draft.tab === "cost" ? /* @__PURE__ */ react_localized_default.createElement(Table, { label: "FBA 库存成本", rows: ["available", "reserved", "unfulfillable", "transit"].map((key, i) => ({ id: key, label: ["可售", "预留（含待发货）", "不可售", "在途（在库外）"][i], quantity: record2[key] })), columns: [{ key: "label", label: "库存状态" }, { key: "quantity", label: "数量", render: (r) => fmt(r.quantity) }, { key: "unitCost", label: "单位成本", render: () => money(unitCost, currency) }, { key: "amount", label: "成本金额", render: (r) => r.quantity == null || unitCost == null ? "暂无数据" : money(Math.round(r.quantity * unitCost * 100) / 100, currency) }] }) : /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-reference-grid" }, /* @__PURE__ */ react_localized_default.createElement(Card, { title: "FBA在库分布" }, ["available", "reserved", "unfulfillable"].map((k, i) => /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-reference-bar", key: k }, /* @__PURE__ */ react_localized_default.createElement("span", null, ["可售", "预留", "不可售"][i], " ", /* @__PURE__ */ react_localized_default.createElement("b", null, fmt(record2[k]))), /* @__PURE__ */ react_localized_default.createElement("i", null, /* @__PURE__ */ react_localized_default.createElement("b", { style: { width: record2.total && record2[k] != null ? Math.min(100, record2[k] / record2.total * 100) + "%" : "0%" } }))))), /* @__PURE__ */ react_localized_default.createElement(Card, { title: "在途与库存预警" }, /* @__PURE__ */ react_localized_default.createElement(Details, { rows: [["在途 / 补货中", record2.transit], ["预警阈值", record2.local.safetyStock], ["当前状态", record2.warning], ["补货缺口", record2.local.safetyStock != null && record2.available != null ? Math.max(0, record2.local.safetyStock - record2.available) : "暂无数据"]] }), /* @__PURE__ */ react_localized_default.createElement(Button, { disabled: !record2.localSku, onClick: physical }, "查看海外仓备货"))), /* @__PURE__ */ react_localized_default.createElement(Card, { title: "FBA本地资料" }, /* @__PURE__ */ react_localized_default.createElement("form", { className: "derp-form", onSubmit: async (e) => {
    e.preventDefault();
    if (await mutate({ type: "upsert", collection: "notes", record: { ...form, id: record2.local.id || uid("FBANOTE"), resource: "fba", storeId: record2.storeId, sourceId: record2.id } })) setDraft({});
  } }, /* @__PURE__ */ react_localized_default.createElement(Input, { label: "本地单位成本", type: "number", min: "0", step: "0.01", value: form.unitCost, onChange: (v) => update("unitCost", number(v)) }), /* @__PURE__ */ react_localized_default.createElement(Select, { label: "FBA成本币种", value: form.costCurrency || record2.local.costCurrency || "USD", empty: "请选择", options: ["CNY", "USD"], onChange: (v) => update("costCurrency", v) }), /* @__PURE__ */ react_localized_default.createElement(Input, { label: "FBA安全库存", type: "number", min: "0", step: "1", value: form.safetyStock, onChange: (v) => update("safetyStock", number(v)) }), /* @__PURE__ */ react_localized_default.createElement(Field, { label: "FBA 本地备注", wide: true }, /* @__PURE__ */ react_localized_default.createElement("textarea", { "aria-label": "FBA本地备注", value: form.note || "", onChange: (e) => update("note", e.target.value) })), /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-form-footer" }, /* @__PURE__ */ react_localized_default.createElement(Button, { primary: true, type: "submit" }, "保存 FBA 本地资料"))))));
}

// src/client/Platform.jsx
function PlatformPage(props) {
  return props.module === "orders" ? /* @__PURE__ */ react_localized_default.createElement(OrdersPage, { ...props }) : /* @__PURE__ */ react_localized_default.createElement(FbaPage, { ...props });
}

// src/client/HomeSettings.jsx
function rangeFor(preset) {
  const to = /* @__PURE__ */ new Date(), from = /* @__PURE__ */ new Date();
  if (preset === "7") from.setDate(to.getDate() - 6);
  if (preset === "30") from.setDate(to.getDate() - 29);
  const local = (d) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  return { from: local(from), to: local(to) };
}
function HomePage({ business, cache, draft, setDraft, go, settings, mutate }) {
  const filter = { ...rangeFor("30"), currency: "USD", ...draft }, set = (k, v) => setDraft({ ...filter, [k]: v }), m = homeMetrics(business, cache, filter), warehouses = business.warehouses || [], products = business.products || [];
  const low = m.reminders.filter((r) => m.stocks.filter((s) => s.sku === r.sku && s.warehouseId === r.warehouseId && (!r.storeId || s.storeId === r.storeId)).reduce((sum, s) => sum + availableStock(s), 0) < Number(r.safetyStock ?? r.minimum ?? 0)), max = Math.max(1, ...m.trend.map((d) => d.value)), whCounts = warehouses.filter((w) => !filter.warehouseId || w.id === filter.warehouseId).map((w) => ({ ...w, count: m.stocks.filter((s) => s.warehouseId === w.id).reduce((s, r) => s + Number(r.quantity || 0), 0) }));
  const events = [...m.purchases.filter((p) => p.expected).map((p) => ({ date: p.expected, title: `采购到货 · ${p.number || p.id}`, target: { module: "procurement", route: "purchase-detail", entity: p.id } })), ...m.transits.filter((r) => r.expected).map((r) => ({ date: r.expected, title: `物流到达 · ${r.sku}`, target: { module: "inventory", route: "inventory-transit", scope: isOverseas2(warehouses.find((w) => w.id === r.warehouseId)) ? "overseas" : "local" } }))];
  const month = (draft.month || filter.to || dateNow()).slice(0, 7), start = /* @__PURE__ */ new Date(`${month}-01T12:00:00`), days = new Date(start.getFullYear(), start.getMonth() + 1, 0).getDate(), offset = (start.getDay() + 6) % 7;
  return /* @__PURE__ */ react_localized_default.createElement(react_localized_default.Fragment, null, /* @__PURE__ */ react_localized_default.createElement("section", { className: "derp-home-filter-panel" }, /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-filterbar derp-home-filters" }, /* @__PURE__ */ react_localized_default.createElement(Select, { label: "店铺", value: filter.storeId, options: Object.values(cache.stores || {}).map((s) => ({ value: s.id, label: s.name || s.id })), onChange: (v) => set("storeId", v) }), /* @__PURE__ */ react_localized_default.createElement(Select, { label: "仓库", value: filter.warehouseId, options: warehouses.map((w) => ({ value: w.id, label: w.name })), onChange: (v) => set("warehouseId", v) }), /* @__PURE__ */ react_localized_default.createElement(Select, { label: "负责人", value: filter.owner, options: [...new Set(products.map((p) => p.owner).filter(Boolean))], onChange: (v) => set("owner", v) }), /* @__PURE__ */ react_localized_default.createElement(Select, { label: "币种", value: filter.currency, options: ["USD", "CNY"], empty: "全部币种", onChange: (v) => set("currency", v) }), /* @__PURE__ */ react_localized_default.createElement(Select, { label: "时间范围", value: filter.preset || "30", options: [{ value: "today", label: "今日" }, { value: "7", label: "近七天" }, { value: "30", label: "近三十天" }, { value: "custom", label: "自定义时间" }], empty: "请选择", onChange: (v) => setDraft({ ...filter, preset: v, ...v === "custom" ? {} : rangeFor(v) }) }), /* @__PURE__ */ react_localized_default.createElement(Input, { label: "开始日期", type: "date", value: filter.from, max: filter.to, onChange: (v) => setDraft({ ...filter, from: v, preset: "custom" }) }), /* @__PURE__ */ react_localized_default.createElement(Input, { label: "结束日期", type: "date", value: filter.to, min: filter.from, onChange: (v) => setDraft({ ...filter, to: v, preset: "custom" }) })), /* @__PURE__ */ react_localized_default.createElement("p", { className: "derp-hint" }, "销售按店铺、日期、币种和已配对产品负责人统计；仓库筛选作用于库存、采购待办和物流。数据缺失时显示“暂无数据”。")), /* @__PURE__ */ react_localized_default.createElement(Kpis, { missing: "—", items: [["销售额", m.sales == null ? null : money(m.sales, filter.currency || "USD"), m.sales == null ? "暂无订单数据" : "平台只读订单"], ["销售订单", m.orderCount, "当前筛选范围"], ["可用库存", m.available == null ? null : fmt(m.available), m.available == null ? "暂无库存数据" : "实体仓本地记录"], ["采购待办", m.purchases.length], ["补货提醒", low.length], ["在途记录", m.transits.length]] }), /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-home-grid" }, /* @__PURE__ */ react_localized_default.createElement(Card, { title: "销售趋势", actions: /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => go({ module: "orders", route: "orders" }) }, "销售订单 →") }, m.trend.length ? /* @__PURE__ */ react_localized_default.createElement("svg", { className: "derp-chart", viewBox: "0 0 600 210", role: "img", "aria-label": "实际销售额趋势" }, [0, 1, 2, 3].map((y) => /* @__PURE__ */ react_localized_default.createElement("g", { key: y }, /* @__PURE__ */ react_localized_default.createElement("line", { x1: "44", x2: "584", y1: 20 + y * 50, y2: 20 + y * 50 }), /* @__PURE__ */ react_localized_default.createElement("text", { x: "0", y: 24 + y * 50 }, fmt(max * (1 - y / 3))))), m.trend.map((d, i) => {
    const n = m.trend.length, bar = 480 / n, x = 58 + i * bar, h = d.value / max * 140;
    return /* @__PURE__ */ react_localized_default.createElement("g", { key: d.date }, /* @__PURE__ */ react_localized_default.createElement("rect", { x, y: 170 - h, width: Math.max(2, bar - 6), height: h, rx: "3" }, /* @__PURE__ */ react_localized_default.createElement("title", null, d.date, ": ", money(d.value, filter.currency))), (n < 10 || i % Math.ceil(n / 8) === 0) && /* @__PURE__ */ react_localized_default.createElement("text", { x, y: "193" }, d.date.slice(5)));
  })) : /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-empty-trend" }, /* @__PURE__ */ react_localized_default.createElement(Empty, { action: /* @__PURE__ */ react_localized_default.createElement(Button, { primary: true, onClick: () => go({ module: "settings", route: "connection" }) }, "连接或导入美国站订单") }, /* @__PURE__ */ react_localized_default.createElement("strong", null, "暂无销售数据"), /* @__PURE__ */ react_localized_default.createElement("small", null, "连接店铺或导入订单后查看趋势")))), /* @__PURE__ */ react_localized_default.createElement(Card, { title: "商品排行" }, /* @__PURE__ */ react_localized_default.createElement(Table, { label: "实际销量排行", rows: m.rank, columns: [{ key: "sku", label: "商品 / SKU", render: (r) => {
    const p = products.find((p2) => p2.sku === r.sku);
    return /* @__PURE__ */ react_localized_default.createElement(Button, { disabled: !p, onClick: () => go({ module: "products", route: "product-detail", entity: p?.id }) }, p?.name || r.sku);
  } }, { key: "quantity", label: "销售数量" }] })), /* @__PURE__ */ react_localized_default.createElement(Card, { title: "采购待办", actions: /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => go({ module: "procurement", route: "purchases" }) }, "采购单 →") }, /* @__PURE__ */ react_localized_default.createElement(Table, { label: "采购待办", rows: m.purchases, columns: [{ key: "number", label: "采购单", render: (p) => /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => go({ module: "procurement", route: "purchase-detail", entity: p.id }) }, p.number || p.id) }, { key: "status", label: "状态", render: (p) => /* @__PURE__ */ react_localized_default.createElement(Badge, null, p.status) }, { key: "expected", label: "预计到货" }] })), /* @__PURE__ */ react_localized_default.createElement(Card, { title: "库存分布" }, /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-distribution" }, whCounts.map((w) => /* @__PURE__ */ react_localized_default.createElement(Button, { source: true, key: w.id, onClick: () => go({ module: "inventory", route: "warehouse-detail", scope: isOverseas2(w) ? "overseas" : "local", entity: w.id }) }, /* @__PURE__ */ react_localized_default.createElement("span", null, w.name), /* @__PURE__ */ react_localized_default.createElement("strong", null, fmt(w.count)), /* @__PURE__ */ react_localized_default.createElement("small", null, isOverseas2(w) ? "海外实体仓" : "本地仓库"))), !whCounts.length && /* @__PURE__ */ react_localized_default.createElement(Empty, null))), /* @__PURE__ */ react_localized_default.createElement(Card, { title: "补货提醒" }, /* @__PURE__ */ react_localized_default.createElement(Table, { label: "首页补货提醒", rows: low, columns: [{ key: "sku", label: "SKU", render: (r) => /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => go({ module: "inventory", route: "sku-detail", scope: isOverseas2(warehouses.find((w) => w.id === r.warehouseId)) ? "overseas" : "local", entity: r.sku }) }, r.sku) }, { key: "safetyStock", label: "安全库存" }, { key: "warehouseId", label: "仓库", render: (r) => warehouses.find((w) => w.id === r.warehouseId)?.name || "—" }] })), /* @__PURE__ */ react_localized_default.createElement(Card, { title: "物流状态", actions: /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => go({ module: "logistics", route: "channels" }) }, "物流渠道 →") }, /* @__PURE__ */ react_localized_default.createElement(Table, { label: "首页物流状态", rows: m.transits, columns: [{ key: "sku", label: "SKU" }, { key: "tracking", label: "物流单号" }, { key: "status", label: "状态", render: (r) => /* @__PURE__ */ react_localized_default.createElement(Badge, null, r.status) }, { key: "expected", label: "预计到达" }] })), /* @__PURE__ */ react_localized_default.createElement(BusinessCalendar, { ...{ business, mutate, go, month }, autoEvents: events, onMonth: (v) => set("month", v) })));
}
function SettingsPage({ business, cache, settings, sync, draft, setDraft, mutate, call, go }) {
  const form = draft.form || settings || {}, set = (k, v) => setDraft({ ...draft, [k]: v }), update = (k, v) => set("form", { ...form, [k]: v }), stores = [...Object.values(cache.stores || {}), ...(draft.detectedStores || []).filter((s) => !cache.stores?.[s.id])].filter((s) => s.marketplace === "US" || s.marketplace == null), storeId = draft.storeId || form.storeIds?.[0] || stores[0]?.id || "", resource = draft.resource || "products", range = { ...rangeFor("30"), ...draft.range || {} };
  const execute = async (action, payload) => {
    setDraft((d) => ({ ...d, working: true, localError: "", lastMessage: "" }));
    try {
      const result = await call(action, payload);
      if (action === "status") setDraft((d) => ({ ...d, working: false, ...payload.action === "doctor" ? { doctor: result } : { detectedStores: result.stores || [], storesResponse: result } }));
      else setDraft((d) => ({ ...d, working: false, lastMessage: "数据同步完成" }));
    } catch (error) {
      setDraft((d) => ({ ...d, working: false, localError: error.message }));
    }
  };
  return /* @__PURE__ */ react_localized_default.createElement(react_localized_default.Fragment, null, /* @__PURE__ */ react_localized_default.createElement(Card, { title: "连接设置" }, /* @__PURE__ */ react_localized_default.createElement("p", { className: "derp-hint" }, "通过官方 ziniao-cli → ZClaw → 已授权美国站店铺页面读取数据。凭据由官方 CLI 管理，不写入插件或浏览器。"), /* @__PURE__ */ react_localized_default.createElement("form", { className: "derp-form", onSubmit: async (e) => {
    e.preventDefault();
    if (await mutate({ type: "settings", settings: { ...form, storeIds: typeof form.storeIds === "string" ? form.storeIds.split(",").map((s) => s.trim()).filter(Boolean) : form.storeIds || [], syncIntervalMinutes: Number(form.syncIntervalMinutes || 0) } })) set("lastMessage", "连接设置已保存");
  } }, /* @__PURE__ */ react_localized_default.createElement(Input, { label: "Node 可执行路径", value: form.nodePath, placeholder: "留空使用宿主运行环境", onChange: (v) => update("nodePath", v) }), /* @__PURE__ */ react_localized_default.createElement(Input, { label: "ziniao-cli 路径", value: form.cliPath, placeholder: "官方 CLI 入口路径", onChange: (v) => update("cliPath", v) }), /* @__PURE__ */ react_localized_default.createElement(Input, { label: "CLI 配置名称", value: form.profile, placeholder: "核对当前 CLI 配置，不自动切换账号", onChange: (v) => update("profile", v) }), /* @__PURE__ */ react_localized_default.createElement(Input, { label: "默认店铺 ID (逗号分隔)", value: Array.isArray(form.storeIds) ? form.storeIds.join(",") : form.storeIds, onChange: (v) => update("storeIds", v) }), /* @__PURE__ */ react_localized_default.createElement(Select, { label: "自动同步", value: String(form.syncIntervalMinutes ?? 0), options: [{ value: "0", label: "关闭" }, { value: "15", label: "每 15 分钟" }, { value: "30", label: "每 30 分钟" }, { value: "60", label: "每 60 分钟" }], empty: "请选择", onChange: (v) => update("syncIntervalMinutes", Number(v)) }), /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-form-footer" }, /* @__PURE__ */ react_localized_default.createElement(Button, { primary: true, type: "submit" }, "保存连接设置"), /* @__PURE__ */ react_localized_default.createElement(Button, { disabled: draft.working, onClick: () => execute("status", { action: "doctor" }) }, "检查 CLI / 授权 / Bridge"), /* @__PURE__ */ react_localized_default.createElement(Button, { disabled: draft.working, onClick: () => execute("status", { action: "stores" }) }, "读取已授权店铺"))), draft.doctor && /* @__PURE__ */ react_localized_default.createElement(react_localized_default.Fragment, null, /* @__PURE__ */ react_localized_default.createElement(Badge, null, draft.doctor.ready ? "连接可用" : "连接未就绪"), /* @__PURE__ */ react_localized_default.createElement("p", null, draft.doctor.message || draft.doctor.code), /* @__PURE__ */ react_localized_default.createElement(Table, { label: "连接检查结果", rows: draft.doctor.checks || [], columns: [{ key: "name", label: "检查项目" }, { key: "ok", label: "结果", render: (r) => /* @__PURE__ */ react_localized_default.createElement(Badge, null, r.ok ? "通过" : "未通过") }, { key: "message", label: "说明" }] })), draft.storesResponse && /* @__PURE__ */ react_localized_default.createElement("p", { className: "derp-hint" }, "已发现 ", stores.length, " 个候选店铺。站点未知时需在采集页面验证；明确非美国站的店铺不进入同步选择。")), /* @__PURE__ */ react_localized_default.createElement(Card, { title: "手动同步与导入" }, /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-filterbar" }, /* @__PURE__ */ react_localized_default.createElement(Select, { label: "同步店铺", value: storeId, options: stores.map((s) => ({ value: s.id, label: `${s.name || s.id} · ${s.marketplace === "US" ? "US" : "站点待验证"}` })), empty: "请选择美国站店铺", onChange: (v) => set("storeId", v) }), /* @__PURE__ */ react_localized_default.createElement(Select, { label: "同步数据", value: resource, options: [{ value: "products", label: "商品" }, { value: "orders", label: "销售订单" }, { value: "fba", label: "FBA 库存" }], empty: "请选择", onChange: (v) => set("resource", v) }), /* @__PURE__ */ react_localized_default.createElement(Input, { label: "同步开始日期", type: "date", value: range.from, max: range.to, onChange: (v) => set("range", { ...range, from: v }) }), /* @__PURE__ */ react_localized_default.createElement(Input, { label: "同步结束日期", type: "date", value: range.to, min: range.from, onChange: (v) => set("range", { ...range, to: v }) }), /* @__PURE__ */ react_localized_default.createElement(Button, { primary: true, disabled: !storeId || draft.working, onClick: () => execute("sync", { mode: "collect", storeId, resource, range: { start: range.from, end: range.to } }) }, draft.working ? "正在读取…" : "只读同步")), /* @__PURE__ */ react_localized_default.createElement("p", { className: "derp-hint" }, "首次采集需要完成紫鸟应用授权并登录美国站。采集失败或分页未完成时保留上次成功缓存；本地产品、采购和备注不被同步覆盖。"), /* @__PURE__ */ react_localized_default.createElement(Input, { label: "导入店铺 ID", value: draft.importStoreId || storeId, placeholder: "可直接填写真实美国站店铺 ID，无需先连接 CLI", onChange: (v) => set("importStoreId", v) }), /* @__PURE__ */ react_localized_default.createElement(Field, { label: "导入 CSV / TSV 文件" }, /* @__PURE__ */ react_localized_default.createElement("input", { "aria-label": "导入平台 CSV 或 TSV", type: "file", accept: ".csv,.tsv,text/csv,text/tab-separated-values", onChange: async (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    if (file.size > 5e6) {
      set("localError", "文件超过 5 MB");
      return;
    }
    setDraft({ ...draft, importText: await file.text(), fileName: file.name });
  } })), /* @__PURE__ */ react_localized_default.createElement(Field, { label: "CSV / TSV 内容", wide: true }, /* @__PURE__ */ react_localized_default.createElement("textarea", { value: draft.importText || "", onChange: (e) => set("importText", e.target.value), placeholder: "粘贴带表头的真实平台导出数据" })), /* @__PURE__ */ react_localized_default.createElement("p", { className: "derp-hint" }, "导入与同步使用相同字段校验，店铺由上方选择。商品报表含 sku、asin、name；订单含 amazon-order-id、purchase-date、sku、quantity，可选 order-total (USD)；FBA 含 sku、asin、available、reserved、inbound。"), /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-toolbar" }, /* @__PURE__ */ react_localized_default.createElement(Button, { disabled: !(draft.importStoreId || storeId) || !draft.importText?.trim() || draft.working, onClick: () => execute("sync", { mode: "import", storeId: draft.importStoreId || storeId, resource, text: draft.importText }) }, "校验并导入"), draft.fileName && /* @__PURE__ */ react_localized_default.createElement("span", null, draft.fileName)), draft.localError && /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-error", role: "alert" }, draft.localError), draft.lastMessage && /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-success", role: "status" }, draft.lastMessage)), /* @__PURE__ */ react_localized_default.createElement(Card, { title: "同步状态" }, /* @__PURE__ */ react_localized_default.createElement(Table, { label: "同步缓存状态", rows: Object.values(cache.stores || {}).flatMap((store) => ["products", "orders", "fba"].map((resource2) => {
    const r = store.resources?.[resource2] || {};
    return { id: `${store.id}|${resource2}`, store: store.name || store.id, resource: resource2, count: (store[resource2] || []).length, ...r, lastSuccessAt: r.lastSuccess || r.lastSuccessAt || r.updatedAt, source: r.source || "—", coverage: r.coverage ? JSON.stringify(r.coverage) : "—" };
  })), columns: [{ key: "store", label: "店铺" }, { key: "resource", label: "数据类型" }, { key: "count", label: "缓存条数" }, { key: "source", label: "来源" }, { key: "lastSuccessAt", label: "最后成功时间" }, { key: "coverage", label: "覆盖范围" }, { key: "status", label: "状态" }, { key: "error", label: "同步错误", render: (r) => r.error?.message || "—" }] }), Object.keys(sync || {}).length > 0 && /* @__PURE__ */ react_localized_default.createElement(Table, { label: "最近同步进度", rows: Object.entries(sync).map(([id, r]) => ({ id, ...r })), columns: [{ key: "id", label: "店铺 / 数据" }, { key: "status", label: "状态" }, { key: "finishedAt", label: "最近完成时间" }, { key: "message", label: "错误信息" }] })));
}

// src/client/LogisticsEditor.jsx
function LogisticsEditor({ editor, carriers, busy, error, updateRecord, onSubmit, onClose }) {
  const r = editor.record, channel = editor.collection === "channels", volume = r.billingMode === "volume", [errors, setErrors] = (0, react_localized_exports.useState)({}), [discard, setDiscard] = (0, react_localized_exports.useState)(false), [carrierQuery, setCarrierQuery] = (0, react_localized_exports.useState)(""), initial = (0, react_localized_exports.useRef)(JSON.stringify(r)), dialog = (0, react_localized_exports.useRef)(null);
  const close = () => {
    if (busy) return;
    if (JSON.stringify(r) !== initial.current) setDiscard(true);
    else onClose();
  };
  const closeRef = (0, react_localized_exports.useRef)(close);
  closeRef.current = close;
  (0, react_localized_exports.useEffect)(() => {
    const previous = document.activeElement;
    dialog.current?.querySelector("input")?.focus();
    const handler = (e) => {
      if (e.key === "Escape") {
        e.stopPropagation();
        closeRef.current();
      }
      if (e.key === "Tab") {
        const nodes = [...dialog.current.querySelectorAll("button,input,select,textarea")].filter((n) => !n.disabled), first = nodes[0], last = nodes.at(-1);
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last?.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first?.focus();
        }
      }
    };
    const el = dialog.current;
    el?.addEventListener("keydown", handler);
    return () => {
      el?.removeEventListener("keydown", handler);
      previous?.focus?.();
    };
  }, []);
  const check = (name, required = false, numeric = false) => {
    const v = r[name];
    if (required && !String(v ?? "").trim()) return "请填写此项";
    if (numeric && (v == null || v === "" || !Number.isFinite(Number(v)) || Number(v) < 0 || ["divisor", "weightStep"].includes(name) && Number(v) === 0)) return ["divisor", "weightStep"].includes(name) ? "请输入大于零的数值" : "请输入非负数值";
    return "";
  };
  const field = (name, label, { required = false, numeric = false, options, area = false, wide = false } = {}) => /* @__PURE__ */ react_localized_default.createElement("label", { className: `derp-field${wide ? " wide" : ""}`, key: name }, /* @__PURE__ */ react_localized_default.createElement("span", null, label, required && /* @__PURE__ */ react_localized_default.createElement("em", { "aria-hidden": "true" }, " *")), area ? /* @__PURE__ */ react_localized_default.createElement("textarea", { "aria-label": label, rows: "3", maxLength: 4e3, value: r[name] || "", onChange: (e) => updateRecord(name, e.target.value) }) : options ? /* @__PURE__ */ react_localized_default.createElement("select", { "aria-label": label, "aria-invalid": !!errors[name], value: r[name] ?? "", onChange: (e) => {
    updateRecord(name, e.target.value);
    setErrors({ ...errors, [name]: "" });
  } }, options.map(([value2, title]) => /* @__PURE__ */ react_localized_default.createElement("option", { key: value2, value: value2 }, title))) : /* @__PURE__ */ react_localized_default.createElement("input", { "aria-label": label, "aria-required": required, "aria-invalid": !!errors[name], type: numeric ? "number" : "text", min: numeric ? ["divisor", "weightStep"].includes(name) ? "0.000001" : "0" : void 0, step: numeric ? "any" : void 0, maxLength: numeric ? void 0 : 256, value: r[name] ?? "", onBlur: () => setErrors((old) => ({ ...old, [name]: check(name, required, numeric) })), onChange: (e) => {
    updateRecord(name, e.target.value);
    setErrors({ ...errors, [name]: "" });
  } }), errors[name] && /* @__PURE__ */ react_localized_default.createElement("small", { className: "derp-field-error", role: "alert" }, errors[name]));
  const group = (title, note, children) => /* @__PURE__ */ react_localized_default.createElement("section", { className: "derp-logistics-group" }, /* @__PURE__ */ react_localized_default.createElement("h3", null, title), note && /* @__PURE__ */ react_localized_default.createElement("p", null, note), /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-form" }, children));
  const submit = (e) => {
    e.preventDefault();
    const next = {};
    for (const key of ["code", "name", ...channel ? ["carrierId", "method", "country"] : []]) {
      const message = check(key, true);
      if (message) next[key] = message;
    }
    if (channel) for (const key of ["baseFee", ...volume ? ["perCbmRate"] : ["perKgRate", "divisor", "weightStep", "minimumWeight"]]) {
      const message = check(key, true, true);
      if (message) next[key] = message;
    }
    setErrors(next);
    if (Object.keys(next).length) {
      requestAnimationFrame(() => dialog.current?.querySelector('[aria-invalid="true"]')?.focus());
      return;
    }
    onSubmit(e);
  };
  return /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-logistics-overlay derp-logistics-editor-overlay" }, /* @__PURE__ */ react_localized_default.createElement("section", { ref: dialog, className: `derp-logistics-editor ${channel ? "channel" : ""}`, role: "dialog", "aria-modal": "true", "aria-label": channel ? "物流渠道编辑" : "物流商编辑" }, /* @__PURE__ */ react_localized_default.createElement("header", null, /* @__PURE__ */ react_localized_default.createElement("div", null, /* @__PURE__ */ react_localized_default.createElement("small", null, "物流资料"), /* @__PURE__ */ react_localized_default.createElement("h2", null, channel ? "物流渠道资料" : "物流商资料"), /* @__PURE__ */ react_localized_default.createElement("p", null, channel ? "维护渠道信息与运费规则，供头程测算自动使用" : "维护合作物流商的基本资料与联系方式")), /* @__PURE__ */ react_localized_default.createElement(Button, { "aria-label": "关闭物流资料", disabled: busy, onClick: close }, "×")), /* @__PURE__ */ react_localized_default.createElement("form", { noValidate: true, onSubmit: submit }, /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-logistics-editor-body" }, /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-logistics-editor-fields" }, group(channel ? "渠道信息" : "基本信息", "标有 * 的项目为必填", /* @__PURE__ */ react_localized_default.createElement(react_localized_default.Fragment, null, field("code", "代码", { required: true }), field("name", channel ? "渠道名称" : "物流商名称", { required: true }), channel ? /* @__PURE__ */ react_localized_default.createElement(react_localized_default.Fragment, null, /* @__PURE__ */ react_localized_default.createElement("label", { className: "derp-field" }, /* @__PURE__ */ react_localized_default.createElement("span", null, "搜索物流商"), /* @__PURE__ */ react_localized_default.createElement("input", { "aria-label": "搜索物流商", placeholder: "按名称或代码查找", value: carrierQuery, onChange: (e) => setCarrierQuery(e.target.value) })), field("carrierId", "物流商", { required: true, options: [["", "请选择物流商"], ...carriers.filter((c) => c.id === r.carrierId || c.status !== "停用" && [c.name, c.code].join(" ").toLowerCase().includes(carrierQuery.toLowerCase())).map((c) => [c.id, c.name + (c.status === "停用" ? "（停用）" : "")])] }), field("method", "派送方式", { required: true }), field("country", "目的国", { required: true })) : /* @__PURE__ */ react_localized_default.createElement(react_localized_default.Fragment, null, field("type", "运输类型"), field("settlement", "结算方式")))), channel ? /* @__PURE__ */ react_localized_default.createElement(react_localized_default.Fragment, null, group("费用设置", "固定费用按整票收取一次", /* @__PURE__ */ react_localized_default.createElement(react_localized_default.Fragment, null, field("billingMode", "计费方式", { options: [["weight", "按重量 kg"], ["volume", "按方数 m³"]] }), field("currency", "费率币种", { options: [["CNY", "CNY 人民币"], ["USD", "USD 美元"]] }), field(volume ? "perCbmRate" : "perKgRate", volume ? "每 m³ 费率" : "每 kg 费率", { required: true, numeric: true }), field("baseFee", "整票固定费用", { required: true, numeric: true }))), !volume && group("计重规则", "每箱分别比较实重与材积重，向上进位后汇总", /* @__PURE__ */ react_localized_default.createElement(react_localized_default.Fragment, null, field("divisor", "材积系数", { required: true, numeric: true }), field("weightStep", "重量进位 kg", { required: true, numeric: true }), field("minimumWeight", "最低计费重量 kg", { required: true, numeric: true })))) : group("联系信息", "", /* @__PURE__ */ react_localized_default.createElement(react_localized_default.Fragment, null, field("contact", "联系人"), field("phone", "联系电话"))), group("补充信息", "", /* @__PURE__ */ react_localized_default.createElement(react_localized_default.Fragment, null, field("status", "状态", { options: [["启用", "启用"], ["停用", "停用"]] }), field("remarks", "备注", { area: true, wide: true }))), error && /* @__PURE__ */ react_localized_default.createElement(ErrorBox, { error: { message: error } })), channel && /* @__PURE__ */ react_localized_default.createElement("aside", { className: "derp-logistics-rule-summary" }, /* @__PURE__ */ react_localized_default.createElement("span", null, "计费规则摘要"), /* @__PURE__ */ react_localized_default.createElement("h3", null, r.name || "新物流渠道"), /* @__PURE__ */ react_localized_default.createElement("dl", null, /* @__PURE__ */ react_localized_default.createElement("dt", null, "派送方式"), /* @__PURE__ */ react_localized_default.createElement("dd", null, r.method || "待填写"), /* @__PURE__ */ react_localized_default.createElement("dt", null, "计费方式"), /* @__PURE__ */ react_localized_default.createElement("dd", null, volume ? "按方数" : "按计费重量"), /* @__PURE__ */ react_localized_default.createElement("dt", null, "费率"), /* @__PURE__ */ react_localized_default.createElement("dd", null, r.currency, " ", r[volume ? "perCbmRate" : "perKgRate"] ?? "—", " / ", volume ? "m³" : "kg"), /* @__PURE__ */ react_localized_default.createElement("dt", null, "整票固定费用"), /* @__PURE__ */ react_localized_default.createElement("dd", null, r.currency, " ", r.baseFee ?? "—", " / 票"), !volume && /* @__PURE__ */ react_localized_default.createElement(react_localized_default.Fragment, null, /* @__PURE__ */ react_localized_default.createElement("dt", null, "材积系数 / 重量进位"), /* @__PURE__ */ react_localized_default.createElement("dd", null, r.divisor, " / ", r.weightStep, " kg"), /* @__PURE__ */ react_localized_default.createElement("dt", null, "最低计费重量"), /* @__PURE__ */ react_localized_default.createElement("dd", null, r.minimumWeight, " kg"))), /* @__PURE__ */ react_localized_default.createElement("p", null, volume ? "总运费＝各箱方数之和 × 每方费率 ＋ 整票固定费用" : "每箱计费重＝实重、材积重、最低重量取大后进位；总运费＝各箱计费重之和 × 每公斤费率 ＋ 整票固定费用"))), /* @__PURE__ */ react_localized_default.createElement("footer", null, /* @__PURE__ */ react_localized_default.createElement("span", null, busy ? "正在保存资料…" : "保存后用于渠道选择与头程运费测算"), /* @__PURE__ */ react_localized_default.createElement(Button, { disabled: busy, onClick: close }, "取消"), /* @__PURE__ */ react_localized_default.createElement(Button, { primary: true, disabled: busy, type: "submit" }, "保存资料"))), discard && /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-logistics-discard", role: "alertdialog", "aria-label": "放弃未保存的物流资料" }, /* @__PURE__ */ react_localized_default.createElement("p", null, "资料尚未保存，是否放弃本次修改？"), /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => setDiscard(false) }, "继续编辑"), /* @__PURE__ */ react_localized_default.createElement(Button, { danger: true, onClick: onClose }, "放弃修改并关闭"))));
}

// src/client/FirstMile.jsx
var blank = () => ({ boxes: 1, unitsPerBox: 1, grossWeight: "", weightUnit: "kg", length: "", width: "", height: "", lengthUnit: "cm" });
function FirstMile({ business, draft, setDraft, mutate, calculate, entity }) {
  const [busy, setBusy] = (0, react_localized_exports.useState)(false), [error, setError] = (0, react_localized_exports.useState)(""), [notice, setNotice] = (0, react_localized_exports.useState)(""), [legacy, setLegacy] = (0, react_localized_exports.useState)(null), [deleting, setDeleting] = (0, react_localized_exports.useState)(null), channels = business.channels || [], carriers = business.carriers || [], quotes = business.quotes || [], channelId = draft.channelId ?? (typeof entity === "string" ? entity : ""), channel = channels.find((c) => c.id === channelId), cartons = draft.cartons || [blank()], currency = draft.currency || "CNY", patch = (change) => setDraft((d) => ({ ...d, ...change, result: null })), result = draft.result;
  const perform = async (fn) => {
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await fn();
    } catch (e) {
      setError(e.message);
    } finally {
      setBusy(false);
    }
  };
  const update = (index, key, value2) => {
    const rows = cartons.map((r, i) => i === index ? { ...r, [key]: value2 } : r);
    patch({ cartons: rows });
  };
  const changeUnit = (index, key, value2) => {
    const r = cartons[index], next = { ...r, [key]: value2 };
    if (key === "weightUnit" && r.grossWeight !== "") next.grossWeight = Number((Number(r.grossWeight) * (value2 === "lb" ? 1 / 0.45359237 : 0.45359237)).toFixed(6));
    if (key === "lengthUnit") {
      for (const k of ["length", "width", "height"]) if (r[k] !== "") next[k] = Number((Number(r[k]) * (value2 === "in" ? 1 / 2.54 : 2.54)).toFixed(6));
    }
    patch({ cartons: cartons.map((row, i) => i === index ? next : row) });
  };
  const volume = (r) => Number(r.length || 0) * Number(r.width || 0) * Number(r.height || 0) * (r.lengthUnit === "in" ? 2.54 ** 3 : 1) / 1e6;
  const pieces = cartons.reduce((n, r) => n + Number(r.boxes || 0) * Number(r.unitsPerBox || 0), 0), boxes = cartons.reduce((n, r) => n + Number(r.boxes || 0), 0), totalVolume = cartons.reduce((n, r) => n + volume(r) * Number(r.boxes || 0), 0), input = () => ({ currency, exchangeRate: currency === (channel?.currency || "CNY") ? 1 : draft.exchangeRate, cartons });
  return /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-first-mile" }, /* @__PURE__ */ react_localized_default.createElement(Card, { title: "头程运费测算" }, /* @__PURE__ */ react_localized_default.createElement("p", { className: "derp-hint" }, "按箱规计算整票运费，派送方式及费用来自物流渠道。固定费用整票收取一次，每箱分别比较毛重与材积重并按渠道规则进位。"), error && /* @__PURE__ */ react_localized_default.createElement(ErrorBox, { error: { message: error }, onClose: () => setError("") }), " ", notice && /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-notice", role: "status" }, /* @__PURE__ */ react_localized_default.createElement("span", null, notice), /* @__PURE__ */ react_localized_default.createElement("button", { onClick: () => setNotice(""), "aria-label": "关闭提示" }, "×")), /* @__PURE__ */ react_localized_default.createElement("fieldset", { className: "derp-action-scope", disabled: busy }, /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-form" }, /* @__PURE__ */ react_localized_default.createElement(Input, { label: "测算名称", value: draft.name, onChange: (name) => patch({ name }) }), /* @__PURE__ */ react_localized_default.createElement(Select, { label: "物流渠道", value: channelId, empty: "请选择已维护费用的渠道", options: channels.filter((c) => c.status !== "停用" && carriers.find((r) => r.id === c.carrierId)?.status !== "停用").map((c) => ({ value: c.id, label: `${c.name} · ${c.currency || "CNY"}` })), onChange: (channelId2) => patch({ channelId: channelId2, exchangeRate: "" }) }), /* @__PURE__ */ react_localized_default.createElement(Input, { label: "派送方式", readOnly: true, value: channel?.method || "请先选择物流渠道" }), /* @__PURE__ */ react_localized_default.createElement(Select, { label: "结算货币", value: currency, options: ["CNY", "USD"], empty: "请选择", onChange: (currency2) => patch({ currency: currency2, exchangeRate: "" }) }), /* @__PURE__ */ react_localized_default.createElement(Input, { label: `汇率（1 ${channel?.currency || "渠道货币"} 兑换 ${currency}）`, type: "number", min: "0.000001", step: "any", readOnly: currency === (channel?.currency || "CNY"), value: currency === (channel?.currency || "CNY") ? 1 : draft.exchangeRate, onChange: (exchangeRate) => patch({ exchangeRate }) }), /* @__PURE__ */ react_localized_default.createElement(Input, { label: "单品总数量", readOnly: true, value: pieces }), /* @__PURE__ */ react_localized_default.createElement(Input, { label: "总箱数", readOnly: true, value: boxes }), /* @__PURE__ */ react_localized_default.createElement(Input, { label: "总方数 m³", readOnly: true, value: Number(totalVolume.toFixed(6)) })), channel && /* @__PURE__ */ react_localized_default.createElement("p", { className: "derp-hint" }, "渠道费用：", channel.billingMode === "volume" ? `${channel.perCbmRate ?? "未填写"} ${channel.currency}/m³` : `${channel.perKgRate ?? "未填写"} ${channel.currency}/kg`, "；整票固定费用 ", channel.baseFee || 0, " ", channel.currency, "。材积系数 ", channel.divisor || 6e3, "。"), cartons.map((r, i) => /* @__PURE__ */ react_localized_default.createElement("section", { className: "derp-carton", key: i }, /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-card-title" }, /* @__PURE__ */ react_localized_default.createElement("h3", null, "箱规 ", i + 1), /* @__PURE__ */ react_localized_default.createElement(Button, { disabled: cartons.length === 1, onClick: () => patch({ cartons: cartons.filter((_, n) => n !== i) }) }, "移除箱规 ", i + 1)), /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-form" }, [["boxes", "箱数"], ["unitsPerBox", "每箱单品数量"], ["grossWeight", "每箱包装毛重"]].map(([key, label]) => /* @__PURE__ */ react_localized_default.createElement(Input, { key, label: `${label} ${i + 1}`, type: "number", min: key === "grossWeight" ? "0.000001" : "1", step: key === "grossWeight" ? "any" : "1", value: r[key], onChange: (v) => update(i, key, v) })), /* @__PURE__ */ react_localized_default.createElement(Select, { label: `重量单位 ${i + 1}`, value: r.weightUnit, options: [{ value: "kg", label: "KG" }, { value: "lb", label: "磅 lb" }], empty: "请选择", onChange: (v) => changeUnit(i, "weightUnit", v) }), [["length", "长"], ["width", "宽"], ["height", "高"]].map(([key, label]) => /* @__PURE__ */ react_localized_default.createElement(Input, { key, label: `${label} ${i + 1}`, type: "number", min: "0.000001", step: "any", value: r[key], onChange: (v) => update(i, key, v) })), /* @__PURE__ */ react_localized_default.createElement(Select, { label: `长度单位 ${i + 1}`, value: r.lengthUnit, options: [{ value: "cm", label: "厘米 cm" }, { value: "in", label: "英寸 in" }], empty: "请选择", onChange: (v) => changeUnit(i, "lengthUnit", v) }), /* @__PURE__ */ react_localized_default.createElement(Input, { label: `每箱方数 m³ ${i + 1}`, readOnly: true, value: Number(volume(r).toFixed(6)) }), /* @__PURE__ */ react_localized_default.createElement(Input, { label: `每箱材积重 kg ${i + 1}`, readOnly: true, value: Number((volume(r) * 1e6 / Number(channel?.divisor || 6e3)).toFixed(6)) })))), /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-toolbar" }, /* @__PURE__ */ react_localized_default.createElement(Button, { disabled: cartons.length >= 100, onClick: () => patch({ cartons: [...cartons, blank()] }) }, "增加箱规"), /* @__PURE__ */ react_localized_default.createElement(Button, { primary: true, disabled: !channelId, onClick: () => perform(async () => {
    const calculated = await calculate({ kind: "head-freight", channelId, input: input() });
    setDraft((d) => ({ ...d, result: calculated }));
    setNotice("头程运费已计算");
  }) }, "计算头程运费"), /* @__PURE__ */ react_localized_default.createElement(Button, { disabled: !result, onClick: () => perform(async () => {
    if (!draft.name?.trim()) throw Error("请填写测算名称");
    const id = draft.quoteId || uid("FREIGHT");
    const snapshot = await mutate({ type: "upsert", collection: "quotes", record: { id, name: draft.name.trim(), kind: "head-freight", channelId, input: input(), result, ...draft.quoteUpdated ? { updated: draft.quoteUpdated } : {} } }, { throwOnError: true });
    const saved = snapshot.business.quotes.find((q) => q.id === id);
    setDraft((d) => ({ ...d, quoteId: id, quoteUpdated: saved.updated, result: saved.result }));
    setNotice("测算方案已保存");
  }) }, "保存测算方案"), /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => {
    setDraft({});
    setError("");
    setLegacy(null);
  } }, "新建方案")))), result && /* @__PURE__ */ react_localized_default.createElement(Card, { title: "头程测算结果" }, /* @__PURE__ */ react_localized_default.createElement(Kpis, { items: [["整票运费", money(result.totalFreight, result.currency)], ["单品分摊运费", money(result.unitFreight, result.currency)], ["平均每箱运费", money(result.boxFreight, result.currency)], ["计费重量 kg", fmt(result.chargeableWeight, 4)]] }), /* @__PURE__ */ react_localized_default.createElement(Details, { rows: [["总件数", result.quantity], ["总箱数", result.boxes], ["总包装毛重 kg", fmt(result.grossWeight, 4)], ["总材积重 kg", fmt(result.dimensionalWeight, 4)], ["总方数 m³", fmt(result.volume, 6)], ["派送方式", result.method], ["渠道原币运费", money(result.originalFreight, result.channelCurrency)], ["结算汇率", result.exchangeRate]] }), /* @__PURE__ */ react_localized_default.createElement(Table, { label: "头程运费箱规明细", rows: result.lines.map((r) => ({ ...r, id: String(r.index) })), columns: [{ key: "index", label: "箱规" }, { key: "boxes", label: "箱数" }, { key: "quantity", label: "件数" }, { key: "grossWeight", label: "毛重 kg" }, { key: "dimensionalWeight", label: "材积重 kg" }, { key: "chargeableWeight", label: "计费重 kg" }, { key: "volume", label: "方数 m³" }] }), /* @__PURE__ */ react_localized_default.createElement("p", { className: "derp-hint" }, "原币与结算币金额分别显示，换汇使用未舍入金额后按分舍入。单品分摊为显示值，汇总以整票运费为准。")), /* @__PURE__ */ react_localized_default.createElement(Card, { title: "已保存测算方案" }, /* @__PURE__ */ react_localized_default.createElement(Table, { label: "测算方案", rows: quotes, columns: [{ key: "name", label: "名称" }, { key: "kind", label: "方案类型", render: (q) => q.kind === "head-freight" ? "头程运费" : "历史费用方案" }, { key: "amount", label: "金额", render: (q) => money(q.result?.totalFreight ?? q.result?.costTotal, q.result?.currency) }, { key: "updated", label: "更新时间" }, { key: "actions", label: "操作", render: (q) => /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-toolbar" }, /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => {
    if (q.kind !== "head-freight") {
      setLegacy(q);
      return;
    }
    setDraft({ name: q.name, quoteId: q.id, quoteUpdated: q.updated, channelId: q.channelId, ...q.input, result: q.result });
    setError("");
  } }, "载入"), /* @__PURE__ */ react_localized_default.createElement(Button, { danger: true, onClick: () => setDeleting(q) }, "删除")) }] })), legacy && /* @__PURE__ */ react_localized_default.createElement(Card, { title: "历史方案", actions: /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => setLegacy(null) }, "关闭") }, /* @__PURE__ */ react_localized_default.createElement(Details, { rows: [["名称", legacy.name], ["费用合计", money(legacy.result?.costTotal, legacy.result?.currency)], ["净利润", money(legacy.result?.netProfit, legacy.result?.currency)], ["数量", legacy.result?.quantity]] }), /* @__PURE__ */ react_localized_default.createElement("p", null, "历史方案保留原计算口径；新建方案使用头程运费计算。")), deleting && /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-product-overlay" }, /* @__PURE__ */ react_localized_default.createElement("section", { className: "derp-card derp-product-dialog", role: "dialog", "aria-modal": "true", "aria-label": "删除测算方案" }, /* @__PURE__ */ react_localized_default.createElement("h2", null, "确认删除测算方案"), /* @__PURE__ */ react_localized_default.createElement("p", { "data-erp-source": true }, deleting.name), error && /* @__PURE__ */ react_localized_default.createElement(ErrorBox, { error: { message: error }, onClose: () => setError("") }), /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-toolbar" }, /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => setDeleting(null) }, "取消"), /* @__PURE__ */ react_localized_default.createElement(Button, { danger: true, disabled: busy, onClick: () => perform(async () => {
    await mutate({ type: "delete", collection: "quotes", id: deleting.id }, { throwOnError: true });
    if (draft.quoteId === deleting.id) setDraft({});
    setDeleting(null);
  }) }, "确认删除")))));
}

// src/client/logistics.css
var logistics_default = ".derp .derp-logistics h2,.derp .derp-logistics h3{margin:0 0 10px}.derp .derp-logistics-heading{justify-content:space-between}.derp .derp-logistics-heading p,.derp .derp-logistics-hint{color:var(--derp-muted,#687993);font-size:12px;line-height:1.7;margin:6px 0 14px}.derp .derp-logistics-estimate-grid{display:grid;grid-template-columns:minmax(420px,1.2fr) minmax(320px,.8fr);gap:18px;margin-bottom:18px;align-items:start}.derp .derp-logistics-kpis{margin:10px 0 20px;display:flex;flex-wrap:wrap;gap:0}.derp .derp-logistics-kpis>section{flex:1;min-width:140px;padding:12px 20px;border-right:1px solid var(--derp-line,#dbe4ef)}.derp .derp-logistics-kpis>section:last-child{border-right:0}.derp .derp-logistics-kpis span{display:block;font-size:12px;color:var(--derp-muted,#687993)}.derp .derp-logistics-kpis strong{display:block;font-size:20px;margin-top:8px;font-variant-numeric:tabular-nums}.derp .derp-logistics-facts{display:grid;grid-template-columns:repeat(2,minmax(120px,1fr));gap:0 24px;margin:12px 0 20px}.derp .derp-logistics-facts>div{padding:12px 0;border-bottom:1px solid var(--derp-line,#dbe4ef)}.derp .derp-logistics-facts dt{font-size:12px;color:var(--derp-muted,#687993);margin-bottom:6px}.derp .derp-logistics-facts dd{margin:0;overflow-wrap:anywhere}.derp .derp-logistics-scroll{overflow:auto}.derp .derp-logistics-scroll table{min-width:600px;width:100%}.derp .derp-logistics-link{border:0;padding:0;background:transparent;color:var(--derp-blue,#1765ff);font:inherit;text-align:left;cursor:pointer}.derp .derp-logistics-link:hover{text-decoration:underline}.derp .derp-logistics-actions{white-space:nowrap}.derp .derp-logistics-actions button{margin-right:5px}.derp .derp-logistics-negative{color:#c7403b}.derp .derp-logistics-notice{padding:10px 14px;margin-bottom:12px;border:1px solid #98d2be;border-radius:6px;color:#16865c;background:rgba(21,144,98,.07)}.derp .derp-logistics-overlay{position:fixed;inset:0;z-index:80;background:rgba(10,21,38,.45);display:flex;justify-content:flex-end;align-items:stretch;padding:18px}.derp .derp-logistics-dialog{width:min(740px,100%);max-height:100%;overflow:auto;box-shadow:0 12px 50px rgba(5,18,39,.25)}.derp .derp-logistics-confirm{width:min(460px,100%);max-height:300px;margin:auto}.derp .derp-logistics-related{display:flex;flex-wrap:wrap;gap:10px}.derp .derp-logistics .derp-toolbar{gap:8px;flex-wrap:wrap}.derp .derp-logistics .derp-toolbar>input{min-width:200px;flex:1}.derp .derp-logistics input,.derp .derp-logistics select,.derp .derp-logistics textarea{color:inherit;background:var(--derp-card,#fff);border:1px solid var(--derp-line,#dbe4ef);border-radius:5px;padding:9px;max-width:100%;font:inherit}.derp .derp-logistics .derp-field{display:flex;flex-direction:column;gap:7px;min-width:0}.derp .derp-logistics .derp-field>span{font-size:12px}.derp .derp-logistics textarea{resize:vertical}.derp .derp-logistics .derp-form{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:14px;margin-bottom:16px}@media(max-width:1100px){.derp .derp-logistics-estimate-grid{grid-template-columns:1fr}}@media(max-width:600px){.derp .derp-logistics .derp-form,.derp .derp-logistics-facts{grid-template-columns:1fr}.derp .derp-logistics-kpis>section{flex-basis:50%;min-width:0;padding:10px;border-bottom:1px solid var(--derp-line,#dbe4ef)}.derp .derp-logistics-kpis strong{font-size:17px}.derp .derp-logistics-overlay{padding:8px}.derp .derp-logistics-scroll table{min-width:520px}.derp .derp-logistics .derp-toolbar>input{min-width:160px}}\n\n.derp .derp-logistics-controls{border:0;margin:0;padding:0;min-width:0}\n\n/* SAP reference: quiet surfaces, grouped forms, one blue primary action. */\n.derp .derp-logistics-editor-overlay{justify-content:center;align-items:center;padding:24px}.derp .derp-logistics-editor{position:relative;width:min(800px,100%);max-height:calc(100dvh - 48px);display:flex;flex-direction:column;background:#fff;color:#223548;border-radius:12px;overflow:hidden;box-shadow:0 16px 60px #0003;font-size:14px}.derp .derp-logistics-editor.channel{width:min(1040px,100%)}.derp .derp-logistics-editor>header{display:flex;justify-content:space-between;gap:16px;padding:24px 28px;border-bottom:1px solid #e0e4e8;background:#fff}.derp .derp-logistics-editor h2{font-size:22px;margin:4px 0 8px}.derp .derp-logistics-editor header small{color:#475e75}.derp .derp-logistics-editor p{margin:0;color:#475e75;line-height:1.6}.derp .derp-logistics-editor form{display:flex;flex-direction:column;min-height:0;overflow:hidden}.derp .derp-logistics-editor-body{display:flex;gap:24px;padding:24px 28px;overflow:auto;min-height:0}.derp .derp-logistics-editor-fields{flex:1;min-width:0}.derp .derp-logistics-group{margin-bottom:24px}.derp .derp-logistics-group:last-child{margin-bottom:0}.derp .derp-logistics-group h3{font-size:16px;margin:0 0 8px}.derp .derp-logistics-group>p{font-size:12px;margin-bottom:16px}.derp .derp-logistics-editor .derp-form{gap:16px;margin:0}.derp .derp-logistics-editor input,.derp .derp-logistics-editor select{min-height:42px;border-radius:8px;background:#fff}.derp .derp-logistics-editor textarea{border-radius:8px}.derp .derp-logistics-editor .wide{grid-column:1/-1}.derp .derp-logistics-editor em{color:#ba1b1b;font-style:normal}.derp .derp-logistics-editor [aria-invalid=true]{border-color:#ba1b1b}.derp .derp-field-error{color:#ba1b1b}.derp .derp-logistics-rule-summary{width:250px;flex-shrink:0;align-self:start;border-radius:8px;padding:20px;background:#f5f6f7}.derp .derp-logistics-rule-summary>span{color:#475e75;font-size:12px}.derp .derp-logistics-rule-summary h3{margin:12px 0 20px;overflow-wrap:anywhere}.derp .derp-logistics-rule-summary dt{font-size:12px;color:#475e75;margin-top:16px}.derp .derp-logistics-rule-summary dd{margin:5px 0 0;overflow-wrap:anywhere;font-weight:600}.derp .derp-logistics-rule-summary p{font-size:12px;margin-top:20px}.derp .derp-logistics-editor footer{padding:16px 28px;display:flex;gap:12px;align-items:center;border-top:1px solid #e0e4e8;background:#fff;flex-shrink:0}.derp .derp-logistics-editor footer>span{margin-right:auto;font-size:12px;color:#475e75}.derp .derp-logistics-editor .derp-button{border-radius:8px;min-height:38px}.derp .derp-logistics-editor .primary{background:#0057d2;border-color:#0057d2}.derp .derp-logistics-editor .primary:hover{background:#0040b0}.derp .derp-logistics-discard{position:absolute;inset:0;display:flex;flex-wrap:wrap;align-content:center;justify-content:center;gap:16px;padding:24px;background:#fffffff7}.derp .derp-logistics-discard>p{width:100%;text-align:center;font-size:16px;margin-bottom:12px}@media(max-width:800px){.derp .derp-logistics-editor-body{flex-direction:column}.derp .derp-logistics-rule-summary{width:auto;align-self:stretch}.derp .derp-logistics-editor .derp-form{grid-template-columns:1fr}.derp .derp-logistics-editor-overlay{padding:8px}.derp .derp-logistics-editor{max-height:calc(100dvh - 16px)}.derp .derp-logistics-editor>header,.derp .derp-logistics-editor-body,.derp .derp-logistics-editor footer{padding:16px}.derp .derp-logistics-editor footer>span{display:none}}\n\n.derp .derp-logistics-editor{--derp-ink:#223548;--derp-input:#fff;--derp-muted:#475e75;--derp-line:#d5dadd;--derp-blue:#0057d2;--derp-card:#fff}.derp .derp-logistics-editor .derp-field>span{font-size:13px;color:#475e75}\n";

// src/client/Logistics.jsx
var carrierKeys = ["id", "code", "name", "status", "type", "settlement", "contact", "phone", "remarks"];
var channelKeys = ["id", "code", "name", "carrierId", "method", "country", "divisor", "weightStep", "minimumWeight", "baseFee", "perKgRate", "perCbmRate", "billingMode", "currency", "status", "remarks"];
var valueText = (value2) => value2 === null || value2 === void 0 || value2 === "" ? "—" : String(value2);
var makeId = (prefix) => `${prefix}-${globalThis.crypto?.randomUUID?.() ?? Date.now().toString(36) + Math.random().toString(36).slice(2, 8)}`;
var money2 = (value2, currency = "USD") => value2 == null ? "—" : `${currency} ${Number(value2).toFixed(2)}`;
function parseLogisticsCsv(source, collection) {
  const allowed = collection === "carriers" ? carrierKeys : collection === "channels" ? channelKeys : null;
  if (!allowed) throw new Error("不支持的物流导入类型");
  const text = String(source ?? "").replace(/^\uFEFF/, "");
  if (text.length > 2e6) throw new Error("导入文件超过 2 MB");
  if (!text.trim()) throw new Error("请选择 CSV / TSV 文件或粘贴内容");
  const delimiter = text.split(/\r?\n/, 1)[0].includes("	") ? "	" : ",";
  let rows = [], row = [], cell = "", quoted = false;
  for (let index = 0; index < text.length; index++) {
    const character = text[index];
    if (character === '"') {
      if (quoted && text[index + 1] === '"') {
        cell += '"';
        index++;
      } else if (!quoted && cell.trim()) throw new Error("CSV 引号必须从字段开头开始");
      else quoted = !quoted;
    } else if (character === delimiter && !quoted) {
      row.push(cell);
      cell = "";
    } else if ((character === "\n" || character === "\r") && !quoted) {
      if (character === "\r" && text[index + 1] === "\n") index++;
      row.push(cell);
      if (row.some((value2) => value2.trim())) rows.push(row);
      row = [];
      cell = "";
    } else cell += character;
  }
  if (quoted) throw new Error("CSV 引号未闭合");
  row.push(cell);
  if (row.some((value2) => value2.trim())) rows.push(row);
  const headers = (rows.shift() || []).map((value2) => value2.trim());
  if (!headers.includes("name") || !headers.includes("code")) throw new Error("导入列必须包含 code 和 name");
  if (new Set(headers).size !== headers.length || headers.some((key) => !allowed.includes(key))) throw new Error("存在重复列或未知列，请使用下载的 CSV 模板");
  if (!rows.length) throw new Error("文件没有待导入记录");
  if (rows.length > 1e3) throw new Error("单次导入最多 1000 条");
  const codes = /* @__PURE__ */ new Set(), ids = /* @__PURE__ */ new Set();
  return rows.map((cells, index) => {
    if (cells.length !== headers.length) throw new Error(`第 ${index + 2} 行列数与表头不一致`);
    const record2 = Object.fromEntries(headers.map((key, i) => [key, cells[i].trim()]));
    if (!record2.code || !record2.name) throw new Error(`第 ${index + 2} 行名称和代码不能为空`);
    if (codes.has(record2.code) || record2.id && ids.has(record2.id)) throw new Error(`第 ${index + 2} 行代码或 ID 重复`);
    codes.add(record2.code);
    if (record2.id) ids.add(record2.id);
    return record2;
  });
}
function exportCsv(collection, rows, template = false) {
  const keys = collection === "carriers" ? carrierKeys : channelKeys;
  const quote = (value2) => {
    let text = String(value2 ?? "");
    if (/^[=+@\-]/.test(text)) text = `'${text}`;
    return `"${text.replaceAll('"', '""')}"`;
  };
  const csv2 = "\uFEFF" + [keys.join(","), ...rows.map((row) => keys.map((key) => quote(row[key])).join(","))].join("\r\n");
  const url = URL.createObjectURL(new Blob([csv2], { type: "text/csv;charset=utf-8" }));
  const anchor = document.createElement("a");
  anchor.href = url;
  anchor.download = `${collection === "carriers" ? "物流商" : "物流渠道"}${template ? "导入模板" : "导出"}.csv`;
  anchor.click();
  setTimeout(() => URL.revokeObjectURL(url), 1e3);
}
function normalizedRecord(collection, record2, business) {
  const result = { ...collection === "channels" ? { divisor: 5e3, weightStep: 0.5, minimumWeight: 0, baseFee: 0, perKgRate: 0, perCbmRate: 0, billingMode: "weight" } : {}, ...record2, id: record2.id || makeId(collection === "carriers" ? "CAR" : "CH"), status: record2.status || "启用" };
  result.code = String(result.code ?? "").trim();
  result.name = String(result.name ?? "").trim();
  if (!result.code || !result.name) throw new Error("名称和代码不能为空");
  if (!["启用", "停用"].includes(result.status)) throw new Error("状态仅支持启用或停用");
  if ((business[collection] || []).some((row) => row.id !== result.id && row.code === result.code)) throw new Error("代码已存在");
  if (collection === "channels") {
    if (!(business.carriers || []).some((row) => row.id === result.carrierId)) throw new Error("请选择已存在的物流商");
    if (!result.method || !result.country) throw new Error("派送方式和目的国不能为空");
    for (const key of result.billingMode === "volume" ? ["baseFee", "perCbmRate"] : ["divisor", "weightStep", "minimumWeight", "baseFee", "perKgRate"]) {
      if (result[key] === "" || result[key] === void 0 || result[key] === null) throw new Error("请填写完整计费规则和费率");
      result[key] = Number(result[key]);
      if (!Number.isFinite(result[key]) || result[key] < 0 || ["divisor", "weightStep"].includes(key) && result[key] === 0) throw new Error("材积系数和重量进位必须大于零，其余费率不能为负数");
    }
    const hidden = result.billingMode === "volume" ? ["divisor", "weightStep", "minimumWeight", "perKgRate"] : ["perCbmRate"];
    const previous = (business.channels || []).find((c) => c.id === result.id), fallback = { divisor: 5e3, weightStep: 0.5, minimumWeight: 0, perKgRate: 0, perCbmRate: 0 };
    for (const key of hidden) {
      const v = result[key];
      if (v == null || v === "" || !Number.isFinite(Number(v)) || Number(v) < 0 || ["divisor", "weightStep"].includes(key) && Number(v) === 0) result[key] = previous?.[key] ?? fallback[key];
    }
    if (!["CNY", "USD"].includes(result.currency)) throw new Error("渠道币种仅支持 CNY / USD");
  }
  return result;
}
function Empty2({ children }) {
  return /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-empty" }, children);
}
var carrierFields = [["代码", "code"], ["物流商名称", "name"], ["运输类型", "type"], ["结算方式", "settlement"], ["联系人", "contact"], ["联系电话", "phone"]];
var channelFields = [["代码", "code"], ["渠道名称", "name"], ["派送方式", "method"], ["目的国", "country"]];
var channelNumbers = [["材积系数", "divisor"], ["重量进位 kg", "weightStep"], ["最低计费重量 kg", "minimumWeight"], ["固定费用", "baseFee"], ["每 kg 费率", "perKgRate"], ["每 m³ 费率", "perCbmRate"]];
function LogisticsPage({ route = "carriers", entity, business = {}, mutate, go, draft = {}, setDraft, calculate }) {
  const [busy, setBusy] = (0, react_localized_exports.useState)(false), [error, setError] = (0, react_localized_exports.useState)(""), [notice, setNotice] = (0, react_localized_exports.useState)("");
  const mounted = (0, react_localized_exports.useRef)(true), identity2 = (0, react_localized_exports.useRef)({ key: "", generation: 0 });
  const targetKey = `${route}|${typeof entity === "object" ? JSON.stringify(entity) : entity ?? ""}`;
  if (identity2.current.key !== targetKey) identity2.current = { key: targetKey, generation: identity2.current.generation + 1 };
  const generation = identity2.current.generation;
  const isCurrent = () => mounted.current && identity2.current.generation === generation;
  (0, react_localized_exports.useEffect)(() => {
    mounted.current = true;
    return () => {
      mounted.current = false;
    };
  }, []);
  (0, react_localized_exports.useEffect)(() => {
    setBusy(false);
    setError("");
    setNotice("");
  }, [targetKey]);
  const carriers = business.carriers || [], channels = business.channels || [], quotes = business.quotes || [];
  const patch = (changes) => {
    if (isCurrent()) setDraft?.((previous) => ({ ...previous, ...changes }));
  };
  const notify = (message) => {
    if (isCurrent()) setNotice(message);
  };
  const perform = async (action) => {
    if (!isCurrent()) return;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      await action();
    } catch (cause) {
      if (isCurrent()) setError(cause?.message || "操作失败，请重试");
    } finally {
      if (isCurrent()) setBusy(false);
    }
  };
  const navigate = (target, id) => {
    if (isCurrent()) go?.(target, id);
  };
  const collection = route.startsWith("carrier") ? "carriers" : "channels";
  const rows = collection === "carriers" ? carriers : channels;
  const isDetail = route.endsWith("-detail");
  const entityId = typeof entity === "object" ? entity?.id : entity;
  const current = rows.find((row) => row.id === entityId);
  const search = String(draft.search || "").trim().toLowerCase();
  const filtered = rows.filter((row) => (!draft.status || row.status === draft.status) && (!search || [row.code, row.name, row.contact, row.country, row.method, carriers.find((carrier) => carrier.id === row.carrierId)?.name].join(" ").toLowerCase().includes(search)));
  const updateRecord = (key, value2) => patch({ editor: { ...draft.editor, record: { ...draft.editor?.record, [key]: value2 } } });
  const edit = (record2) => {
    setError("");
    patch({ editor: { collection, record: record2 ? { ...collection === "channels" ? { perCbmRate: 0, billingMode: "weight" } : {}, ...record2 } : collection === "carriers" ? { id: makeId("CAR"), status: "启用", code: "", name: "", type: "", settlement: "", contact: "", phone: "", remarks: "" } : { id: makeId("CH"), status: "启用", code: "", name: "", carrierId: "", method: "", country: "", divisor: 5e3, weightStep: 0.5, minimumWeight: 0, baseFee: 0, perKgRate: 0, perCbmRate: 0, billingMode: "weight", currency: "CNY", remarks: "" } } });
  };
  const saveEditor = (event) => {
    event.preventDefault();
    perform(async () => {
      const record2 = normalizedRecord(draft.editor.collection, draft.editor.record, business);
      await mutate({ type: "upsert", collection: draft.editor.collection, record: record2 });
      patch({ editor: null });
      notify("已保存");
    });
  };
  const toggle = (row) => perform(async () => {
    await mutate({ type: "upsert", collection, record: { ...row, status: row.status === "停用" ? "启用" : "停用" } });
    notify("状态已更新");
  });
  const previewImport = () => {
    try {
      const parsed = parseLogisticsCsv(draft.importText, collection);
      const records = parsed.map((record2) => {
        const existing = rows.find((row) => record2.id ? row.id === record2.id : row.code === record2.code);
        return normalizedRecord(collection, { ...existing || {}, ...record2, id: existing?.id || record2.id || makeId(collection === "carriers" ? "CAR" : "CH") }, business);
      });
      patch({ importRecords: records });
      setError("");
    } catch (cause) {
      setError(cause.message);
      patch({ importRecords: null });
    }
  };
  const commitImport = () => perform(async () => {
    await mutate({ type: "batch", operations: draft.importRecords.map((record2) => ({ type: "upsert", collection, record: record2 })) });
    patch({ importOpen: false, importRecords: null, importText: "" });
    notify("已完整导入，所有记录一次保存");
  });
  const deleteRecord = () => perform(async () => {
    await mutate({ type: "delete", collection, id: draft.deleteId });
    patch({ deleteId: null });
    if (isDetail) navigate(collection === "carriers" ? "carriers" : "channels");
    notify("已删除");
  });
  const editor = draft.editor;
  if (route === "estimate") return /* @__PURE__ */ react_localized_default.createElement(FirstMile, { ...{ business, draft, setDraft, mutate, calculate, entity } });
  return /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-logistics" }, /* @__PURE__ */ react_localized_default.createElement("style", null, logistics_default), /* @__PURE__ */ react_localized_default.createElement("fieldset", { className: "derp-logistics-controls", disabled: busy }, /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-toolbar derp-logistics-heading" }, /* @__PURE__ */ react_localized_default.createElement("div", null, /* @__PURE__ */ react_localized_default.createElement("h2", null, route === "estimate" ? "费用测算" : collection === "carriers" ? "物流商管理" : "物流渠道"), /* @__PURE__ */ react_localized_default.createElement("p", null, "本地维护物流资料与费率")), isDetail && /* @__PURE__ */ react_localized_default.createElement("button", { className: "derp-button", onClick: () => navigate(collection === "carriers" ? "carriers" : "channels") }, "返回列表")), error && /* @__PURE__ */ react_localized_default.createElement(ErrorBox, { error: { message: error }, onClose: () => setError("") }), notice && /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-logistics-notice", role: "status" }, /* @__PURE__ */ react_localized_default.createElement("span", null, notice), /* @__PURE__ */ react_localized_default.createElement("button", { type: "button", onClick: () => setNotice(""), "aria-label": "关闭提示" }, "×")), !isDetail ? /* @__PURE__ */ react_localized_default.createElement(react_localized_default.Fragment, null, /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-kpis derp-logistics-kpis" }, /* @__PURE__ */ react_localized_default.createElement("section", null, /* @__PURE__ */ react_localized_default.createElement("span", null, collection === "carriers" ? "物流商总数" : "物流渠道总数"), /* @__PURE__ */ react_localized_default.createElement("strong", null, rows.length)), /* @__PURE__ */ react_localized_default.createElement("section", null, /* @__PURE__ */ react_localized_default.createElement("span", null, "启用"), /* @__PURE__ */ react_localized_default.createElement("strong", null, rows.filter((row) => row.status !== "停用").length)), /* @__PURE__ */ react_localized_default.createElement("section", null, /* @__PURE__ */ react_localized_default.createElement("span", null, "停用"), /* @__PURE__ */ react_localized_default.createElement("strong", null, rows.filter((row) => row.status === "停用").length))), /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-toolbar" }, /* @__PURE__ */ react_localized_default.createElement("button", { className: "derp-button primary", disabled: busy, onClick: () => edit() }, collection === "carriers" ? "添加物流商" : "添加物流渠道"), /* @__PURE__ */ react_localized_default.createElement("button", { className: "derp-button", onClick: () => {
    setError("");
    patch({ importOpen: true, importRecords: null });
  } }, "导入 CSV / TSV"), /* @__PURE__ */ react_localized_default.createElement("button", { className: "derp-button", onClick: () => exportCsv(collection, filtered) }, "导出当前结果"), /* @__PURE__ */ react_localized_default.createElement("button", { className: "derp-button", onClick: () => exportCsv(collection, [], true) }, "下载导入模板"), /* @__PURE__ */ react_localized_default.createElement("input", { "aria-label": "搜索物流名称或代码", placeholder: "搜索名称 / 代码 / 目的国", value: draft.search || "", onChange: (event) => patch({ search: event.target.value }) }), /* @__PURE__ */ react_localized_default.createElement("select", { "aria-label": "筛选物流状态", value: draft.status || "", onChange: (event) => patch({ status: event.target.value }) }, /* @__PURE__ */ react_localized_default.createElement("option", { value: "" }, "全部状态"), /* @__PURE__ */ react_localized_default.createElement("option", null, "启用"), /* @__PURE__ */ react_localized_default.createElement("option", null, "停用"))), /* @__PURE__ */ react_localized_default.createElement("section", { className: "derp-card" }, /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-logistics-scroll" }, /* @__PURE__ */ react_localized_default.createElement("table", { className: "derp-table", "aria-label": collection === "carriers" ? "物流商列表" : "物流渠道列表" }, /* @__PURE__ */ react_localized_default.createElement("thead", null, /* @__PURE__ */ react_localized_default.createElement("tr", null, /* @__PURE__ */ react_localized_default.createElement("th", null, "代码"), /* @__PURE__ */ react_localized_default.createElement("th", null, "名称"), collection === "carriers" ? /* @__PURE__ */ react_localized_default.createElement(react_localized_default.Fragment, null, /* @__PURE__ */ react_localized_default.createElement("th", null, "类型"), /* @__PURE__ */ react_localized_default.createElement("th", null, "联系人"), /* @__PURE__ */ react_localized_default.createElement("th", null, "联系电话"), /* @__PURE__ */ react_localized_default.createElement("th", null, "接口状态")) : /* @__PURE__ */ react_localized_default.createElement(react_localized_default.Fragment, null, /* @__PURE__ */ react_localized_default.createElement("th", null, "物流商"), /* @__PURE__ */ react_localized_default.createElement("th", null, "派送方式"), /* @__PURE__ */ react_localized_default.createElement("th", null, "目的国"), /* @__PURE__ */ react_localized_default.createElement("th", null, "费率")), /* @__PURE__ */ react_localized_default.createElement("th", null, "状态"), /* @__PURE__ */ react_localized_default.createElement("th", null, "操作"))), /* @__PURE__ */ react_localized_default.createElement("tbody", null, filtered.map((row) => /* @__PURE__ */ react_localized_default.createElement("tr", { key: row.id }, /* @__PURE__ */ react_localized_default.createElement("td", { "data-erp-source": true }, row.code), /* @__PURE__ */ react_localized_default.createElement("td", { "data-erp-source": true }, /* @__PURE__ */ react_localized_default.createElement("button", { className: "derp-logistics-link", onClick: () => navigate(collection === "carriers" ? "carrier-detail" : "channel-detail", row.id) }, row.name)), collection === "carriers" ? /* @__PURE__ */ react_localized_default.createElement(react_localized_default.Fragment, null, /* @__PURE__ */ react_localized_default.createElement("td", { "data-erp-source": true }, valueText(row.type)), /* @__PURE__ */ react_localized_default.createElement("td", { "data-erp-source": true }, valueText(row.contact)), /* @__PURE__ */ react_localized_default.createElement("td", { "data-erp-source": true }, valueText(row.phone)), /* @__PURE__ */ react_localized_default.createElement("td", null, /* @__PURE__ */ react_localized_default.createElement("span", { className: "derp-badge" }, "未配置"))) : /* @__PURE__ */ react_localized_default.createElement(react_localized_default.Fragment, null, /* @__PURE__ */ react_localized_default.createElement("td", { "data-erp-source": true }, carriers.find((carrier) => carrier.id === row.carrierId)?.name || "—"), /* @__PURE__ */ react_localized_default.createElement("td", { "data-erp-source": true }, valueText(row.method)), /* @__PURE__ */ react_localized_default.createElement("td", { "data-erp-source": true }, valueText(row.country)), /* @__PURE__ */ react_localized_default.createElement("td", null, money2(row.baseFee, row.currency), " ＋ ", money2(row.billingMode === "volume" ? row.perCbmRate : row.perKgRate, row.currency), "/", row.billingMode === "volume" ? "m³" : "kg")), /* @__PURE__ */ react_localized_default.createElement("td", null, /* @__PURE__ */ react_localized_default.createElement("span", { className: "derp-badge" }, row.status || "启用")), /* @__PURE__ */ react_localized_default.createElement("td", { className: "derp-logistics-actions" }, /* @__PURE__ */ react_localized_default.createElement("button", { className: "derp-button", disabled: busy, onClick: () => edit(row) }, "编辑"), /* @__PURE__ */ react_localized_default.createElement("button", { className: "derp-button", disabled: busy, onClick: () => toggle(row) }, row.status === "停用" ? "启用" : "停用"), /* @__PURE__ */ react_localized_default.createElement("button", { className: "derp-button", disabled: busy, onClick: () => patch({ deleteId: row.id }) }, "删除"))))))), !filtered.length && /* @__PURE__ */ react_localized_default.createElement(Empty2, null, rows.length ? "没有符合筛选条件的记录" : collection === "carriers" ? "暂无物流商，请添加或导入" : "暂无物流渠道，请添加或导入"))) : !current ? /* @__PURE__ */ react_localized_default.createElement(Empty2, null, "记录不存在或已删除") : /* @__PURE__ */ react_localized_default.createElement("section", { className: "derp-card" }, /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-toolbar" }, /* @__PURE__ */ react_localized_default.createElement("h3", { "data-erp-source": true }, current.name), /* @__PURE__ */ react_localized_default.createElement("span", { className: "derp-badge" }, current.status || "启用"), /* @__PURE__ */ react_localized_default.createElement("button", { className: "derp-button primary", disabled: busy, onClick: () => edit(current) }, "编辑资料"), /* @__PURE__ */ react_localized_default.createElement("button", { className: "derp-button", disabled: busy, onClick: () => toggle(current) }, current.status === "停用" ? "启用" : "停用")), /* @__PURE__ */ react_localized_default.createElement("dl", { className: "derp-logistics-facts" }, (collection === "carriers" ? carrierFields : [...channelFields, ...channelNumbers, ["币种", "currency"]]).map(([label, key]) => /* @__PURE__ */ react_localized_default.createElement("div", { key }, /* @__PURE__ */ react_localized_default.createElement("dt", null, label), /* @__PURE__ */ react_localized_default.createElement("dd", null, valueText(current[key])))), collection === "carriers" ? /* @__PURE__ */ react_localized_default.createElement("div", null, /* @__PURE__ */ react_localized_default.createElement("dt", null, "接口状态"), /* @__PURE__ */ react_localized_default.createElement("dd", null, "未配置")) : /* @__PURE__ */ react_localized_default.createElement("div", null, /* @__PURE__ */ react_localized_default.createElement("dt", null, "物流商"), /* @__PURE__ */ react_localized_default.createElement("dd", null, /* @__PURE__ */ react_localized_default.createElement("button", { className: "derp-logistics-link", onClick: () => navigate("carrier-detail", current.carrierId) }, carriers.find((carrier) => carrier.id === current.carrierId)?.name || "—"))), /* @__PURE__ */ react_localized_default.createElement("div", null, /* @__PURE__ */ react_localized_default.createElement("dt", null, "备注"), /* @__PURE__ */ react_localized_default.createElement("dd", null, valueText(current.remarks)))), collection === "carriers" && /* @__PURE__ */ react_localized_default.createElement(react_localized_default.Fragment, null, /* @__PURE__ */ react_localized_default.createElement("h3", null, "关联物流渠道"), !channels.some((channel) => channel.carrierId === current.id) ? /* @__PURE__ */ react_localized_default.createElement(Empty2, null, "暂无关联渠道") : /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-logistics-related" }, channels.filter((channel) => channel.carrierId === current.id).map((channel) => /* @__PURE__ */ react_localized_default.createElement("button", { className: "derp-button", key: channel.id, "data-erp-source": true, onClick: () => navigate("channel-detail", channel.id) }, channel.name, " · ", channel.country)))), collection === "channels" && /* @__PURE__ */ react_localized_default.createElement("button", { className: "derp-button primary", onClick: () => {
    navigate("estimate", current.id);
  } }, "进入头程运费测算")), editor && /* @__PURE__ */ react_localized_default.createElement(LogisticsEditor, { key: editor.record.id, ...{ editor, carriers, busy, error, updateRecord }, onSubmit: saveEditor, onClose: () => patch({ editor: null }) }), draft.importOpen && /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-logistics-overlay" }, /* @__PURE__ */ react_localized_default.createElement("section", { className: "derp-card derp-logistics-dialog", role: "dialog", "aria-modal": "true", "aria-label": "物流导入" }, /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-toolbar" }, /* @__PURE__ */ react_localized_default.createElement("h3", null, "导入", collection === "carriers" ? "物流商" : "物流渠道"), /* @__PURE__ */ react_localized_default.createElement("button", { className: "derp-button", disabled: busy, onClick: () => patch({ importOpen: false }) }, "关闭")), /* @__PURE__ */ react_localized_default.createElement("p", { className: "derp-logistics-hint" }, "使用模板的英文列名。按 ID 或代码更新已有资料；全部记录通过校验后一次保存，最多 1000 条。渠道 carrierId 填写已存在物流商的 ID（可在物流商导出中查看）。"), /* @__PURE__ */ react_localized_default.createElement("input", { type: "file", accept: ".csv,.tsv,text/csv,text/tab-separated-values", "aria-label": "选择物流导入文件", onChange: async (event) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.size > 2e6) {
        setError("导入文件超过 2 MB");
        return;
      }
      patch({ importText: await file.text(), importRecords: null });
    }
  } }), /* @__PURE__ */ react_localized_default.createElement("label", { className: "derp-field" }, /* @__PURE__ */ react_localized_default.createElement("span", null, "CSV / TSV 内容"), /* @__PURE__ */ react_localized_default.createElement("textarea", { "aria-label": "CSV / TSV 内容", rows: "10", value: draft.importText || "", onChange: (event) => patch({ importText: event.target.value, importRecords: null }) })), error && /* @__PURE__ */ react_localized_default.createElement(ErrorBox, { error: { message: error }, onClose: () => setError("") }), /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-toolbar" }, /* @__PURE__ */ react_localized_default.createElement("button", { className: "derp-button", disabled: busy, onClick: previewImport }, "校验并预览"), /* @__PURE__ */ react_localized_default.createElement("button", { className: "derp-button primary", disabled: busy || !draft.importRecords?.length, onClick: commitImport }, "确认导入")), draft.importRecords && /* @__PURE__ */ react_localized_default.createElement(react_localized_default.Fragment, null, /* @__PURE__ */ react_localized_default.createElement("p", null, draft.importRecords.length, " 条记录通过校验"), /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-logistics-scroll" }, /* @__PURE__ */ react_localized_default.createElement("table", { className: "derp-table" }, /* @__PURE__ */ react_localized_default.createElement("thead", null, /* @__PURE__ */ react_localized_default.createElement("tr", null, /* @__PURE__ */ react_localized_default.createElement("th", null, "代码"), /* @__PURE__ */ react_localized_default.createElement("th", null, "名称"), /* @__PURE__ */ react_localized_default.createElement("th", null, "状态"))), /* @__PURE__ */ react_localized_default.createElement("tbody", null, draft.importRecords.slice(0, 20).map((row) => /* @__PURE__ */ react_localized_default.createElement("tr", { key: row.id }, /* @__PURE__ */ react_localized_default.createElement("td", { "data-erp-source": true }, row.code), /* @__PURE__ */ react_localized_default.createElement("td", { "data-erp-source": true }, row.name), /* @__PURE__ */ react_localized_default.createElement("td", null, row.status))))))))), draft.deleteId && /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-logistics-overlay" }, /* @__PURE__ */ react_localized_default.createElement("section", { className: "derp-card derp-logistics-confirm", role: "dialog", "aria-modal": "true", "aria-label": "确认删除物流资料" }, /* @__PURE__ */ react_localized_default.createElement("h3", null, "确认删除此记录？"), /* @__PURE__ */ react_localized_default.createElement("p", null, "关联中的物流商或渠道需要先解除关联，才能删除。"), /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-toolbar" }, /* @__PURE__ */ react_localized_default.createElement("button", { className: "derp-button", disabled: busy, onClick: () => patch({ deleteId: null }) }, "取消"), /* @__PURE__ */ react_localized_default.createElement("button", { className: "derp-button primary", disabled: busy, onClick: deleteRecord }, "确认删除")), error && /* @__PURE__ */ react_localized_default.createElement(ErrorBox, { error: { message: error }, onClose: () => setError("") })))));
}

// src/client/style.css
var style_default = '.derp{--derp-card:#fff;--derp-background:#f3f6fb;--derp-line:#dde5f0;--derp-muted:#75869f;--derp-blue:#1765ff;--derp-ink:#142741;--derp-input:#fff;--derp-nav:#1c2d46;--derp-head:#18283f;color:var(--derp-ink);background:var(--derp-background);height:100%;min-height:500px;width:100%;display:flex;flex-direction:column;font-family:Inter,"Microsoft YaHei",system-ui,sans-serif;font-size:13px;line-height:1.6;position:relative;isolation:isolate}.derp *{box-sizing:border-box}.derp button,.derp input,.derp textarea,.derp select{font:inherit}.derp button{cursor:pointer}.derp button:disabled{cursor:not-allowed;opacity:.5}.derp button:focus-visible,.derp input:focus-visible,.derp select:focus-visible,.derp textarea:focus-visible{outline:2px solid #72a5ff;outline-offset:2px}.derp-header{display:flex;align-items:center;gap:18px;background:var(--derp-head);color:#e1ebfa;min-height:58px;padding:9px 18px;border-bottom:1px solid #344963;flex-shrink:0}.derp-brand{border:0;background:none;color:#fff;display:flex;align-items:center;gap:10px;white-space:nowrap}.derp-brand strong{font-size:25px;color:#7cadff;letter-spacing:-1px}.derp-brand b{font-size:16px}.derp-header-breadcrumb{color:#a3b7d5;font-size:12px}.derp-version{background:#2b4262;padding:4px 9px;border-radius:5px;font-size:11px;white-space:nowrap;color:#bcd6ff}.derp-global-search{margin-left:auto;position:relative;width:280px}.derp-global-search input{width:100%;padding:7px 11px;border:1px solid #526787;border-radius:6px;color:#152843;background:#f6f9ff}.derp-search-results{position:absolute;top:40px;right:0;z-index:20;background:var(--derp-card);color:var(--derp-ink);border:1px solid var(--derp-line);box-shadow:0 10px 30px #0003;width:360px;max-height:400px;overflow:auto}.derp-search-results button{display:flex;flex-direction:column;border:0;border-bottom:1px solid var(--derp-line);background:none;width:100%;text-align:left;padding:10px 14px;color:var(--derp-ink)}.derp-search-results small{color:var(--derp-muted)}.derp-search-results p{padding:14px}.derp-layout{display:flex;flex:1;min-height:0;overflow:hidden}.derp-sidebar{width:190px;flex:0 0 190px;background:var(--derp-nav);color:#d5e2f5;border-right:1px solid #344763;padding:14px 9px;overflow:auto;display:flex;flex-direction:column;gap:4px}.derp-sidebar button{border:0;background:none;color:inherit;text-align:left;min-height:34px;border-radius:5px}.derp-sidebar>button{padding:9px 15px;font-size:14px}.derp-sidebar button:hover{background:#314665}.derp-sidebar button.active{background:#254c88;color:#fff;box-shadow:inset 3px 0 #70a6ff}.derp-nav-title{display:flex;justify-content:space-between;width:100%;font-weight:600;padding:9px 13px;font-size:13px}.derp-nav-group{margin-bottom:4px}.derp-nav-row{position:relative}.derp-nav-row>button:first-child{padding:7px 10px 7px 28px;width:100%;font-size:12px}.derp-tree-toggle{position:absolute;top:0;right:0;width:25px;text-align:center!important;min-height:34px}.derp-third-nav{padding:3px 0 5px 21px;margin-left:19px;border-left:1px solid #59708e}.derp-third-nav button{display:block;width:100%;padding:5px 10px;font-size:12px}.derp-sidebar-footer{border-top:1px solid #3c4d64;margin-top:20px;padding:16px 11px;color:#a4b9d6;font-size:11px;display:flex;flex-wrap:wrap;gap:7px}.derp-sidebar-footer small{width:100%;padding-left:14px}.derp-connection-dot{width:7px;height:7px;border-radius:50%;background:#8394ac;margin-top:6px}.derp-connection-dot.has-cache{background:#12b791}.derp-workspace{flex:1;min-width:0;display:flex;flex-direction:column;min-height:0}.derp-page-tabs{background:#253650;display:flex;gap:5px;padding:5px 9px;overflow-x:auto;min-height:43px;flex-shrink:0;border-bottom:1px solid #425777}.derp-page-tab{width:158px;flex:0 0 158px;border:1px solid #526984;display:flex;background:#2b405e;border-radius:5px 5px 0 0;height:33px;color:#dbe8ff;overflow:hidden}.derp-page-tab.active{background:var(--derp-card);color:var(--derp-blue);border-color:#8aabdb}.derp-page-tab button{color:inherit;background:none;border:0;padding:5px 8px;font-size:11px;overflow:hidden;white-space:nowrap;text-overflow:ellipsis}.derp-page-tab button:first-child{flex:1;text-align:left;min-width:0}.derp-page-tab .derp-close{width:24px;flex:0 0 24px;padding:0;font-size:16px;color:#8fa2bd}.derp-page-tab em{font-size:9px;line-height:14px;background:#54709480;padding:1px 3px;border-radius:3px;font-style:normal;margin-right:5px}.derp-page-tab i{font-style:normal;color:#d79d14;font-size:14px;margin-left:4px}.derp-content{overflow:auto;padding:18px 22px 30px;flex:1;min-height:0}.derp-page-heading{margin-bottom:14px}.derp-breadcrumb{display:flex;gap:8px;align-items:center;font-size:11px;color:var(--derp-muted)}.derp-breadcrumb button{border:0;background:none;padding:0;color:var(--derp-muted)}.derp-title-row{display:flex;align-items:center;gap:10px;margin-top:5px}.derp h1{font-size:25px;line-height:1.4;margin:0;color:var(--derp-ink);font-weight:750;letter-spacing:-.6px}.derp-level-label{background:#e9f0fc;color:#5c77a0;padding:2px 7px;border-radius:4px;font-size:10px}.derp-heading-actions{margin-left:auto;display:flex;align-items:center;gap:10px;color:var(--derp-muted);font-size:10px}.derp-button{display:inline-flex;align-items:center;justify-content:center;gap:5px;padding:6px 12px;border:1px solid var(--derp-line);border-radius:5px;background:var(--derp-input);color:var(--derp-ink);line-height:1.6;white-space:nowrap;font-size:12px}.derp-button.primary{color:#fff;background:var(--derp-blue);border-color:var(--derp-blue);box-shadow:0 2px 5px #1765ff18}.derp-button.danger{color:#d44956;border-color:#e5b8bd}.derp-button:hover:not(:disabled){filter:brightness(.97);border-color:#8babdf}.derp-button small{display:block;font-size:10px;color:var(--derp-blue)}.derp-table .derp-button{border:0;background:none;color:var(--derp-blue);padding:0;white-space:normal;display:flex;align-items:flex-start;text-align:left;flex-direction:column;box-shadow:none}.derp-card{border:1px solid var(--derp-line);background:var(--derp-card);border-radius:8px;padding:16px;margin-bottom:14px;min-width:0}.derp-card-title{display:flex;align-items:center;justify-content:space-between;gap:12px;margin-bottom:14px;flex-wrap:wrap}.derp-card h2{font-size:16px;font-weight:700;margin:0}.derp h3{font-size:13px;margin:20px 0 8px}.derp-kpis{display:grid;grid-auto-flow:column;grid-auto-columns:minmax(0,1fr);background:var(--derp-card);border:1px solid var(--derp-line);border-radius:8px;padding:16px 0;margin-bottom:14px;overflow:hidden}.derp-kpis section{padding:0 20px;border-right:1px solid var(--derp-line);min-width:0}.derp-kpis section:last-child{border-right:0}.derp-kpis span{display:block;font-size:12px;color:var(--derp-muted)}.derp-kpis strong{display:block;font-size:24px;color:var(--derp-ink);line-height:1.4;margin-top:5px;overflow-wrap:anywhere}.derp-kpis small{display:block;color:var(--derp-muted);font-size:10px;margin-top:2px}.derp-toolbar{display:flex;align-items:center;gap:7px;flex-wrap:wrap}.derp-filterbar{display:flex;gap:9px;flex-wrap:wrap;align-items:flex-end;margin-bottom:14px}.derp-filterbar .derp-field{min-width:110px;max-width:220px;flex:1}.derp-field{display:flex;flex-direction:column;gap:5px;min-width:0;margin:0}.derp-field>span{font-size:11px;color:var(--derp-muted);font-weight:500}.derp input:not([type=checkbox]),.derp select,.derp textarea{background:var(--derp-input);color:var(--derp-ink);border:1px solid var(--derp-line);border-radius:5px;padding:7px 10px;width:100%;min-width:0}.derp textarea{min-height:90px;resize:vertical}.derp input[type=checkbox]{accent-color:var(--derp-blue);width:14px;height:14px}.derp-form{display:grid;grid-template-columns:repeat(3,minmax(0,1fr));gap:14px;margin:15px 0}.derp-form .wide{grid-column:1/-1}.derp-form-footer{grid-column:1/-1;display:flex;flex-wrap:wrap;gap:8px;border-top:1px solid var(--derp-line);padding-top:14px}.derp-dimensions{border:1px solid var(--derp-line);border-radius:6px;padding:10px 12px;display:grid;grid-template-columns:repeat(3,1fr);gap:8px;grid-column:1/-1}.derp-dimensions legend,.derp-lines legend{color:var(--derp-muted);font-size:11px;padding:0 5px}.derp-lines{grid-column:1/-1;padding:12px;border:1px solid var(--derp-line);border-radius:6px}.derp-line{display:grid;grid-template-columns:2fr 1fr 1fr auto;gap:10px;align-items:end;margin-bottom:10px}.derp-lines>b{float:right}.derp-details{display:grid;grid-template-columns:repeat(3,1fr);gap:0;margin:0 0 15px}.derp-details div{padding:9px 10px;border-bottom:1px solid var(--derp-line);min-width:0}.derp-details dt{color:var(--derp-muted);font-size:10px}.derp-details dd{margin:4px 0 0;overflow-wrap:anywhere;font-size:12px}.derp-table-wrap{border:1px solid var(--derp-line);border-radius:6px;overflow:hidden;margin-top:12px;background:var(--derp-card)}.derp-table-scroll{overflow:auto}.derp-table{border-collapse:collapse;width:100%;font-size:12px;white-space:nowrap;min-width:550px}.derp-table th{text-align:left;padding:10px 12px;background:var(--derp-background);font-weight:600;border-bottom:1px solid var(--derp-line);color:var(--derp-ink)}.derp-table td{padding:11px 12px;border-bottom:1px solid var(--derp-line);color:var(--derp-ink);vertical-align:middle;max-width:240px;white-space:normal;overflow-wrap:anywhere}.derp-table td small{display:block;color:var(--derp-muted);font-size:10px}.derp-table tr:hover td{background:#1765ff07}.derp-table tr.selected td{background:#1765ff0d}.derp-table .check{width:36px}.derp-table-search{display:flex;align-items:center;gap:10px;padding:10px;background:var(--derp-card);color:var(--derp-muted);font-size:11px}.derp-table-search input{max-width:340px}.derp-pagination{display:flex;align-items:center;justify-content:flex-end;gap:9px;padding:10px;color:var(--derp-muted);font-size:11px}.derp-pagination span{margin-right:auto}.derp-pagination b{font-size:10px}.derp-pagination .derp-button{padding:3px 8px;font-size:10px}.derp-empty{min-height:140px;display:flex;align-items:center;justify-content:center;flex-direction:column;gap:8px;padding:25px;color:var(--derp-muted);font-size:12px}.derp-empty-icon{font-size:30px;color:#aebdd3;line-height:1}.derp-empty p{margin:0}.derp-badge{display:inline-flex;font-size:10px;border-radius:4px;padding:2px 7px;background:#edf2fa;color:#6e7b91}.derp-badge.good{color:#00846d;background:#e1f4ee}.derp-badge.bad{color:#ba4351;background:#fbe9ec}.derp-badge.wait{color:#9c6700;background:#fff3d9}.derp-hint{font-size:11px;color:var(--derp-muted);margin:8px 0 13px}.derp-error{padding:11px 14px;border:1px solid #dfa5ac;background:#feeff1;color:#b73343;border-radius:6px;margin:8px 0;overflow-wrap:anywhere}.derp-notice,.derp-success{display:flex;justify-content:space-between;align-items:center;background:#e4f5ee;color:#00846d;border:1px solid #b6decf;border-radius:5px;padding:8px 12px;margin-bottom:12px;font-size:11px}.derp-notice button{border:0;background:none;color:inherit}.derp-bulk{display:flex;gap:8px;align-items:center;flex-wrap:wrap;padding:10px;background:var(--derp-background);border-radius:6px;margin-bottom:10px}.derp-bulk select,.derp-bulk input{width:145px}.derp-bulk b{font-size:11px;margin-right:6px}.derp-subtabs{display:flex;gap:7px;padding-bottom:12px;border-bottom:1px solid var(--derp-line);margin-bottom:15px;overflow-x:auto}.derp-source-banner{display:flex;align-items:center;justify-content:space-between;padding:8px 12px;background:#e9f0ff;border:1px solid #c8d9fa;color:#426397;border-radius:6px;margin-bottom:12px;font-size:11px}.derp-home-grid{display:grid;grid-template-columns:1.3fr 1fr;gap:0 14px}.derp-home-grid .wide{grid-column:1/-1}.derp-chart{display:block;width:100%;height:240px}.derp-chart line{stroke:var(--derp-line);stroke-width:1}.derp-chart text{fill:var(--derp-muted);font-size:10px}.derp-chart rect{fill:var(--derp-blue)}.derp-distribution,.derp-movement-links{display:grid;grid-template-columns:repeat(auto-fit,minmax(150px,1fr));gap:10px}.derp-distribution .derp-button,.derp-movement-links .derp-button{display:flex;flex-direction:column;align-items:flex-start;padding:14px;white-space:normal}.derp-distribution strong{font-size:26px;line-height:1.3}.derp-distribution small{color:var(--derp-muted)}.derp-movement-links span{font-size:10px;opacity:.8}.derp-calendar{display:grid;grid-template-columns:repeat(7,minmax(0,1fr));border-top:1px solid var(--derp-line);border-left:1px solid var(--derp-line)}.derp-calendar>b{padding:7px;text-align:center;background:var(--derp-background);font-size:11px}.derp-calendar>div{min-height:86px;border-right:1px solid var(--derp-line);border-bottom:1px solid var(--derp-line);padding:8px;font-size:11px}.derp-calendar .today{background:#1765ff08}.derp-calendar .today>b{background:var(--derp-blue);color:#fff;padding:2px 5px;border-radius:50%}.derp-calendar .blank{background:var(--derp-background)}.derp-calendar .derp-button{display:block;width:100%;white-space:normal;font-size:9px;padding:3px;border:0;background:#edf3fd;margin-top:4px;color:var(--derp-blue)}.derp-menu-toggle{display:none!important}\n@media(prefers-color-scheme:dark){.derp{--derp-card:#1b2637;--derp-background:#131d2b;--derp-line:#34445a;--derp-muted:#9db0ca;--derp-blue:#5793ff;--derp-ink:#e1eafb;--derp-input:#142033}.derp-level-label,.derp-source-banner{background:#273b58;color:#b4cfff}.derp-error{background:#3c242d;color:#ffb4c0;border-color:#75505a}.derp-notice,.derp-success{background:#1a3934;color:#82e1c7;border-color:#335d51}.derp-badge.good{background:#1c443c;color:#7ddac1}.derp-badge.bad{background:#472b37;color:#ffadbd}.derp-badge.wait{background:#463b26;color:#ebcf89}}\n[data-theme=dark] .derp,.dark .derp{--derp-card:#1b2637;--derp-background:#131d2b;--derp-line:#34445a;--derp-muted:#9db0ca;--derp-blue:#5793ff;--derp-ink:#e1eafb;--derp-input:#142033}.derp[data-theme=dark]{--derp-card:#1b2637;--derp-background:#131d2b;--derp-line:#34445a;--derp-muted:#9db0ca;--derp-blue:#5793ff;--derp-ink:#e1eafb;--derp-input:#142033}\n@media(max-width:1100px){.derp-header-breadcrumb,.derp-version{display:none}.derp-form{grid-template-columns:repeat(2,minmax(0,1fr))}.derp-kpis section{padding:0 12px}.derp-kpis strong{font-size:21px}.derp-home-grid{grid-template-columns:1fr}.derp-content{padding:15px}.derp-sidebar{width:172px;flex-basis:172px}.derp-heading-actions>span{display:none}.derp-details{grid-template-columns:repeat(2,1fr)}}\n@media(max-width:720px){.derp-header{gap:10px;padding:9px 10px}.derp-header>.derp-button{font-size:10px;padding:5px 7px}.derp-brand b{display:none}.derp-brand strong{font-size:22px}.derp-global-search{width:auto;flex:1}.derp-global-search input{font-size:11px}.derp-search-results{width:min(360px,calc(100vw - 30px));right:-75px}.derp-menu-toggle{display:inline-flex!important;background:none!important;color:#fff!important;border:0!important;padding:0!important}.derp-sidebar{display:none;position:absolute;top:58px;bottom:0;left:0;width:190px;z-index:10;box-shadow:10px 0 30px #0004}.derp-sidebar.open{display:flex}.derp-content{padding:12px}.derp h1{font-size:21px}.derp-kpis{display:grid;grid-auto-flow:unset;grid-template-columns:repeat(2,minmax(0,1fr));padding:6px 0}.derp-kpis section{padding:10px 14px;border-bottom:1px solid var(--derp-line)}.derp-kpis section:nth-child(2n){border-right:0}.derp-kpis strong{font-size:22px}.derp-form{grid-template-columns:1fr}.derp-details{grid-template-columns:1fr 1fr}.derp-card{padding:12px}.derp-filterbar .derp-field{min-width:130px}.derp-home-grid{display:block}.derp-line{grid-template-columns:1fr 1fr}.derp-line .derp-field:first-child{grid-column:1/-1}.derp-dimensions{grid-template-columns:1fr}.derp-level-label{display:none}.derp-heading-actions .derp-button{font-size:10px}.derp-calendar>div{padding:5px;min-height:65px}.derp-calendar .derp-button{font-size:8px}.derp-bulk input,.derp-bulk select{width:130px}.derp-page-tab{width:158px;flex-basis:158px}.derp-chart{height:200px}}\n\n.derp .derp-global-error{position:sticky;top:0;z-index:5;background:var(--derp-background);padding:2px 0 6px}\nbody[data-ds-dark-theme] .derp{--derp-card:#1b2637;--derp-background:#131d2b;--derp-line:#34445a;--derp-muted:#9db0ca;--derp-blue:#5793ff;--derp-ink:#e1eafb;--derp-input:#142033}\nbody[data-ds-dark-theme] .derp .derp-level-label,body[data-ds-dark-theme] .derp .derp-source-banner{background:#273b58;color:#b4cfff}\nbody:not([data-ds-dark-theme]) .derp{--derp-card:#fff;--derp-background:#f3f6fb;--derp-line:#dde5f0;--derp-muted:#75869f;--derp-blue:#1765ff;--derp-ink:#142741;--derp-input:#fff}\nbody:not([data-ds-dark-theme]) .derp .derp-level-label{background:#e9f0fc;color:#5c77a0}\nbody:not([data-ds-dark-theme]) .derp .derp-source-banner{background:#e9f0ff;color:#426397}\nbody:not([data-ds-dark-theme]) .derp .derp-error{background:#feeff1;color:#b73343;border-color:#dfa5ac}\nbody:not([data-ds-dark-theme]) .derp .derp-notice,body:not([data-ds-dark-theme]) .derp .derp-success{background:#e4f5ee;color:#00846d;border-color:#b6decf}\nbody:not([data-ds-dark-theme]) .derp .derp-badge.good{background:#e1f4ee;color:#00846d}\nbody:not([data-ds-dark-theme]) .derp .derp-badge.bad{background:#fbe9ec;color:#ba4351}\nbody:not([data-ds-dark-theme]) .derp .derp-badge.wait{background:#fff3d9;color:#9c6700}\nbody[data-ds-dark-theme] .derp .derp-error{background:#3c242d;color:#ffb4c0;border-color:#75505a}\nbody[data-ds-dark-theme] .derp .derp-notice,body[data-ds-dark-theme] .derp .derp-success{background:#1a3934;color:#82e1c7;border-color:#335d51}\nbody[data-ds-dark-theme] .derp .derp-badge.good{background:#1c443c;color:#7ddac1}\nbody[data-ds-dark-theme] .derp .derp-badge.bad{background:#472b37;color:#ffadbd}\nbody[data-ds-dark-theme] .derp .derp-badge.wait{background:#463b26;color:#ebcf89}\n.derp .derp-header{padding-top:max(9px,var(--dsh-frame-top-clearance,0px));padding-left:max(18px,var(--dsh-frame-leading-clearance,0px))}\n[data-theme=light] .derp{--derp-card:#fff;--derp-background:#f3f6fb;--derp-line:#dde5f0;--derp-muted:#75869f;--derp-blue:#1765ff;--derp-ink:#142741;--derp-input:#fff}\n\n.derp .derp-action-scope{border:0;margin:0;padding:0;min-width:0}.derp .derp-action-scope:disabled{opacity:.85}.derp .derp-action-scope:disabled button,.derp .derp-action-scope:disabled input,.derp .derp-action-scope:disabled select{cursor:wait}\n.derp .derp-product-filter{padding:18px;border:1px solid var(--derp-line);border-radius:8px;background:var(--derp-card);margin-bottom:18px}.derp .derp-product-filter>.derp-toolbar{margin-bottom:18px}.derp .derp-product-types{display:flex;gap:8px;flex-wrap:wrap;margin-left:12px}.derp .derp-product-filter .derp-filterbar{gap:10px}.derp .derp-product-tools{margin-bottom:12px}.derp .derp-product-image,.derp .derp-product-noimage{width:48px;height:48px;object-fit:contain;border:1px solid var(--derp-line);border-radius:5px;background:var(--derp-input)}.derp .derp-product-noimage{display:flex;align-items:center;justify-content:center;text-align:center;white-space:normal;font-size:10px;color:var(--derp-muted)}.derp .derp-product-image.large,.derp .derp-product-noimage.large{width:120px;height:120px}.derp .derp-product-more{position:relative}.derp .derp-product-more summary{padding:6px 12px;border:1px solid var(--derp-line);border-radius:5px;cursor:pointer;list-style:none}.derp .derp-product-more[open]>div{position:absolute;z-index:15;min-width:180px;top:38px;left:0;display:flex;flex-direction:column;padding:8px;background:var(--derp-card);border:1px solid var(--derp-line);box-shadow:0 8px 25px #0002;border-radius:6px}.derp .derp-product-more .derp-button{text-align:left;justify-content:flex-start;border:0}.derp .derp-product-overlay{position:absolute;inset:0;z-index:40;background:#12213b70;display:flex;align-items:center;justify-content:center;padding:24px}.derp .derp-product-dialog{width:min(900px,100%);max-height:90%;overflow:auto;box-shadow:0 12px 45px #0004}.derp .derp-product-dialog .derp-field{margin:12px 0}.derp .derp-product-editor-actions{justify-content:flex-end;margin-bottom:16px}.derp .derp-product-form{grid-template-columns:repeat(4,minmax(0,1fr))}.derp .derp-product-form>.derp-dimensions{grid-column:1/-1}.derp .derp-product-gallery{display:flex;gap:16px;flex-wrap:wrap;margin-bottom:12px}.derp .derp-product-gallery>div{display:flex;flex-direction:column;gap:5px}.derp .derp-product-gallery img{width:110px;height:110px;object-fit:contain;border:1px solid var(--derp-line);border-radius:6px;background:var(--derp-input)}.derp .derp-barcode-labels{display:flex;flex-wrap:wrap;gap:12px;margin:16px 0}.derp .derp-barcode-labels>div{width:240px;padding:12px;background:#fff;color:#000;border:1px solid #ddd}.derp .derp-barcode-labels svg{width:100%;height:90px}\n@media(max-width:1100px){.derp .derp-product-form{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(max-width:720px){.derp .derp-product-form{grid-template-columns:1fr}.derp .derp-product-overlay{padding:10px}.derp .derp-product-types{margin-left:0}.derp .derp-product-filter{padding:12px}}\n\n/* Purchase-only additions; v1.0.1 product styles are retained. */\n.derp .derp-purchase-filters{background:var(--derp-background);padding:14px;border:1px solid var(--derp-line);border-radius:8px;margin:14px 0}\n.derp .derp-purchase-bulk{flex-wrap:wrap;gap:8px}\n.derp .derp-purchase-products>div{display:flex;align-items:center;gap:8px;margin:4px 0;min-width:130px}\n.derp .derp-purchase-products small,.derp .derp-table td>small{display:block;margin-top:4px;color:var(--derp-muted)}\n.derp .derp-purchase-check{display:flex;align-items:center;gap:8px;padding:8px 0}\n.derp .derp-purchase-editor-actions{justify-content:flex-end;margin-bottom:12px}\n.derp .derp-purchase-summary{display:grid;grid-template-columns:2fr 1fr;gap:16px}\n.derp .derp-purchase-totals{margin:0}.derp .derp-purchase-totals>div{display:flex;justify-content:space-between;gap:12px;padding:12px 0}.derp .derp-purchase-totals dd{margin:0}.derp .derp-purchase-totals .total{border-top:1px solid var(--derp-line);font-size:19px;font-weight:700;color:var(--derp-blue)}\n@media(max-width:800px){.derp .derp-purchase-summary{grid-template-columns:1fr}.derp .derp-purchase-bulk{align-items:flex-start}}\n\n/* Order / inventory / warehouse additions, scoped to new pages. */\n.derp .derp-reference-grid{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:16px;margin:14px 0}\n.derp .derp-reference-product{display:flex;align-items:center;gap:10px;min-width:145px}.derp .derp-reference-product small,.derp .derp-table td>small{display:block;color:var(--derp-muted);margin-top:3px}\n.derp .derp-reference-steps{display:grid;grid-auto-flow:column;grid-auto-columns:1fr;gap:12px;margin:16px 0}.derp .derp-reference-steps>div{border:1px solid var(--derp-line);border-radius:6px;padding:12px}.derp .derp-reference-steps small{display:block;color:var(--derp-muted)}\n.derp .derp-reference-check{display:flex;align-items:center;gap:7px;padding:7px 0}.derp .derp-reference-filters{background:var(--derp-card);padding:12px;border:1px solid var(--derp-line);border-radius:8px;margin-bottom:14px}\n.derp .derp-reference-bar{padding:10px 0}.derp .derp-reference-bar>span{display:flex;justify-content:space-between;gap:12px}.derp .derp-reference-bar>i{display:block;height:9px;background:var(--derp-line);border-radius:5px;margin-top:6px;overflow:hidden}.derp .derp-reference-bar>i>b{display:block;height:100%;background:var(--derp-blue);border-radius:5px}\n.derp .derp-reference-location-layout{display:grid;grid-template-columns:220px minmax(0,1fr);gap:14px}.derp .derp-reference-tree{border-left:1px solid var(--derp-line);padding:5px 0 5px 12px;margin-left:14px}.derp .derp-reference-tree>span{display:block;color:var(--derp-muted);font-size:11px}\n@media(max-width:850px){.derp .derp-reference-grid,.derp .derp-reference-location-layout{grid-template-columns:1fr}.derp .derp-reference-steps{grid-auto-flow:unset;grid-template-columns:1fr 1fr}.derp .derp-bulk{flex-wrap:wrap}}\n\n/* Conversation revision: shared interaction and page layouts. */\n.derp .derp-error{display:flex;align-items:flex-start;gap:14px;justify-content:space-between}.derp-error>span{min-width:0}.derp-error>button{border:0;background:transparent;color:inherit;font-size:20px;line-height:1;cursor:pointer;padding:0 3px;flex-shrink:0}\n.derp-product-hero{display:flex;align-items:center;gap:26px;padding:12px}.derp-product-hero h2{font-size:26px;margin-bottom:12px}.derp-completeness{margin-left:auto;min-width:170px;color:var(--derp-muted)}.derp-completeness strong{display:block;font-size:30px;color:var(--derp-blue);margin:8px 0}.derp-completeness progress{width:100%;accent-color:var(--derp-blue)}.derp-detail-grid{display:grid;grid-template-columns:minmax(0,3fr) minmax(220px,1fr);gap:18px}.derp-detail-grid>.derp-card:last-child{text-align:center}.derp-detail-grid>.derp-card:last-child img{display:block;margin:15px auto}.derp-detail-barcode svg{width:100%;max-height:110px;margin:15px 0}.derp-product-gallery>div{align-items:flex-start;max-width:140px}\n.derp-world-clock{position:relative;display:flex;justify-content:flex-end;margin-bottom:18px}.derp-clock-chip{display:flex;gap:9px;align-items:center;background:var(--derp-card);border:1px solid var(--derp-line);border-radius:6px;padding:7px 12px;font-variant-numeric:tabular-nums}.derp-clock-chip>span{color:var(--derp-muted)}.derp-clock-options{position:absolute;right:0;top:45px;z-index:25;background:var(--derp-card);border:1px solid var(--derp-line);padding:18px;border-radius:8px;box-shadow:0 8px 25px #0002}.derp-clock-options>label{display:flex;align-items:center;gap:10px;padding:8px 0}.derp-clock-options>.derp-toolbar{margin-top:12px}\n.derp-master-filters{padding:16px;background:var(--derp-background);border-radius:8px;margin-bottom:18px}.derp-master-filters .derp-filterbar:last-child{margin-bottom:0}.derp-carton{padding:16px;background:var(--derp-background);border:1px solid var(--derp-line);border-radius:8px;margin-bottom:16px}.derp-carton .derp-form{grid-template-columns:repeat(4,minmax(0,1fr))}.derp-first-mile>.derp-card{margin-bottom:18px}.derp-subtabs{gap:12px;margin-top:16px;margin-bottom:20px;padding:12px 0}.derp-logistics-notice{display:flex;justify-content:space-between;gap:12px}.derp-logistics-notice button{background:transparent;border:0;color:inherit;cursor:pointer}\n@media(max-width:900px){.derp-detail-grid{grid-template-columns:1fr}.derp-product-hero{flex-wrap:wrap}.derp-completeness{margin-left:0}.derp-carton .derp-form{grid-template-columns:repeat(2,minmax(0,1fr))}}@media(max-width:520px){.derp-product-hero{padding:0;gap:14px}.derp-product-hero h2{font-size:21px}.derp .derp-carton .derp-form{grid-template-columns:1fr}.derp-world-clock>.derp-toolbar{justify-content:flex-start}.derp-clock-chip{padding:5px 8px;font-size:11px}}\n\n.derp-field>label{font-size:11px;color:var(--derp-muted);font-weight:500}\n\n.derp .derp-picker{width:min(1100px,95vw)}.derp .derp-picker-selected{display:flex;gap:8px;flex-wrap:wrap;max-height:110px;overflow:auto;margin:12px 0}.derp .derp-calendar .derp-calendar-event{overflow-wrap:anywhere;white-space:normal;text-align:left}.derp .derp-calendar-event.completed{text-decoration:line-through;opacity:.6}.derp .derp-reminder-list{max-height:55vh;overflow:auto}.derp .derp-reminder-list article{display:flex;gap:16px;align-items:center;justify-content:space-between;padding:16px 0;border-bottom:1px solid #dbe4ef}.derp .derp-reminder-list small{display:block;margin-top:8px;color:#687993}.derp .derp-reminder-list p{white-space:pre-wrap;overflow-wrap:anywhere}\n\n.derp .derp-product-overlay h2{overflow-wrap:anywhere}\n\n.derp .derp-calendar>div>.derp-button:first-child{font-size:12px;font-weight:600;text-align:left;background:none}.derp .derp-calendar .today>.derp-button:first-child{color:#fff;background:var(--derp-blue);width:auto;border-radius:6px;padding:2px 6px}\n';

// src/client/olda.css
var olda_default = '/* ERP surfaces use the active application theme, including manual theme selection. */\nbody .derp.derp-olda {\n  --derp-card: var(--dsw-alias-bg-layer-1);\n  --derp-background: var(--dsw-alias-bg-base);\n  --derp-line: var(--dsw-alias-border-l1);\n  --derp-muted: var(--dsw-alias-label-secondary);\n  --derp-blue: var(--dsw-alias-brand-primary);\n  --derp-ink: var(--dsw-alias-label-primary);\n  --derp-input: var(--dsw-alias-bg-layer-1);\n  --derp-nav: var(--dsw-alias-bg-base);\n  --derp-head: var(--dsw-alias-bg-base);\n  min-height: 0;\n  overflow: hidden;\n  font-family: var(--dsw-font-family);\n  color-scheme: inherit;\n}\n.derp-olda * { scrollbar-width: thin; scrollbar-color: var(--dsw-alias-scrollbar-bg-l1) transparent; }\n.derp-olda :is(button,input,select,textarea):focus-visible { outline-color: var(--derp-blue); }\n.derp-olda .derp-header {\n  min-height: 68px;\n  gap: 16px;\n  padding: 16px 24px 10px;\n  border: 0;\n  color: var(--derp-ink);\n  flex-wrap: wrap;\n}\n.derp-olda .derp-brand { padding: 0; color: var(--derp-ink); font-size: 22px; font-weight: 500; line-height: 1.4; }\n.derp-olda .derp-header-description { color: var(--derp-muted); font-size: 13px; }\n.derp-olda .derp-global-search { width: min(360px,100%); min-width: 160px; }\n.derp-olda .derp-global-search input { border-color: var(--dsw-alias-border-l2); background: var(--derp-card); color: var(--derp-ink); min-height: 38px; }\n.derp-olda .derp-search-results { top: calc(100% + 6px); width: min(360px,100%); max-height: 45dvh; border-radius: var(--dsw-radius-sm); box-shadow: 0 12px 30px color-mix(in srgb,var(--derp-ink) 12%,transparent); }\n.derp-olda .derp-search-results b { font-weight: 500; }\n.derp-olda .derp-business-nav {\n  display: flex;\n  align-items: stretch;\n  flex: none;\n  gap: 22px;\n  min-height: 46px;\n  margin: 0 24px;\n  border-bottom: 1px solid var(--derp-line);\n  overflow-x: auto;\n}\n.derp-olda .derp-business-nav > :is(button,select) {\n  flex: none;\n  width: auto;\n  min-height: 44px;\n  padding: 10px 2px;\n  border: 0;\n  border-radius: 0;\n  border-bottom: 2px solid transparent;\n  background: transparent;\n  color: var(--derp-ink);\n  font-size: 13px;\n  font-weight: 500;\n  cursor: pointer;\n}\n.derp-olda .derp-business-nav > select { width: 104px; }\n.derp-olda .derp-business-nav > select:is([data-nav-group="procurement"],[data-nav-group="logistics"]) { width: 72px; }\n.derp-olda .derp-business-nav option { color: var(--derp-ink); background: var(--derp-card); }\n.derp-olda .derp-business-nav > .active { color: var(--derp-blue); border-bottom-color: var(--derp-blue); }\n.derp-olda .derp-business-nav > :focus-visible { outline-offset: -3px; }\n@supports (appearance: base-select) {\n  .derp-olda .derp-business-nav > select,\n  .derp-olda .derp-business-nav > select:is([data-nav-group="procurement"],[data-nav-group="logistics"]) {\n    appearance: base-select;\n    align-items: center;\n    width: auto;\n    padding-inline: 8px;\n    border-radius: var(--dsw-radius-sm);\n  }\n  .derp-olda .derp-business-nav > select::picker-icon {\n    content: "";\n    box-sizing: border-box;\n    width: 7px;\n    height: 7px;\n    margin-inline-start: 8px;\n    border: solid currentColor;\n    border-width: 0 1.5px 1.5px 0;\n    transform: rotate(45deg);\n  }\n  .derp-olda .derp-business-nav > select:open {\n    background: color-mix(in srgb, var(--derp-blue) 8%, transparent);\n    color: var(--derp-blue);\n  }\n  .derp-olda .derp-business-nav > select:open::picker-icon { transform: rotate(225deg); }\n  .derp-olda .derp-business-nav > select::picker(select) {\n    appearance: base-select;\n    min-width: 200px;\n    max-height: min(420px, 60dvh);\n    overflow-y: auto;\n    margin-top: 8px;\n    padding: 6px;\n    border: 1px solid var(--derp-line);\n    border-radius: var(--dsw-radius-md);\n    background: var(--derp-card);\n    color: var(--derp-ink);\n    box-shadow: var(--dsw-elevation-prominent);\n  }\n  .derp-olda .derp-business-nav option { min-height: 38px; padding: 8px 10px; border-radius: var(--dsw-radius-sm); }\n  .derp-olda .derp-business-nav option[disabled] { display: none; }\n  .derp-olda .derp-business-nav option:is(:hover,:focus) { background: var(--dsw-alias-interactive-bg-hover); }\n}\n.derp-olda .derp-workspace { width: 100%; }\n.derp-olda .derp-content { padding: 24px; }\n.derp-olda .derp-page-heading { margin-bottom: 18px; }\n.derp-olda .derp-title-row { flex-wrap: wrap; gap: 12px; margin-top: 0; }\n.derp-olda :is(h1,h2,h3,strong,b) { font-weight: 500; }\n.derp-olda h1 { font-size: 28px; letter-spacing: -.5px; }\n.derp-olda .derp-card h2 { font-size: 18px; }\n.derp-olda .derp-heading-actions { flex-wrap: wrap; gap: 16px; min-width: 0; }\n.derp-olda .derp-breadcrumb { margin-bottom: 10px; }\n.derp-olda .derp-page-tabs { margin: 0; min-height: 42px; padding: 8px 24px 0; background: var(--derp-background); border-color: var(--derp-line); }\n.derp-olda .derp-page-tab { background: var(--dsw-alias-bg-module-platform); color: var(--derp-muted); border-color: var(--derp-line); }\n.derp-olda .derp-page-tab.active { background: var(--derp-card); color: var(--derp-blue); border-color: var(--dsw-alias-border-l2); }\n.derp-olda .derp-page-tab em { color: var(--derp-muted); background: var(--dsw-alias-bg-layer-2); }\n.derp-olda .derp-page-tab .derp-close { color: var(--derp-muted); }\n.derp-olda :is(input:not([type=checkbox]),select,textarea,.derp-button) { border-radius: var(--dsw-radius-sm); }\n.derp-olda .derp-button { min-height: 36px; font-size: 13px; }\n.derp-olda .derp-button.primary { color: var(--dsw-alias-label-primary-foreground); box-shadow: none; }\n.derp-olda .derp-button.danger { color: var(--dsw-alias-state-error-primary); border-color: color-mix(in srgb,var(--dsw-alias-state-error-primary) 35%,var(--derp-line)); }\n.derp-olda .derp-card { border-radius: 12px; padding: 20px; margin-bottom: 18px; }\n.derp-olda .derp-home-filter-panel { border: 1px solid var(--derp-line); border-radius: 12px; padding: 18px; background: var(--derp-card); margin-bottom: 18px; }\n.derp-olda .derp-home-filters { display: grid; grid-template-columns: repeat(7,minmax(0,1fr)); gap: 12px; margin: 0; }\n.derp-olda .derp-home-filters .derp-field { min-width: 0; max-width: none; }\n.derp-olda .derp-field > label { font-size: 12px; }\n.derp-olda .derp-home-filters :is(input,select) { min-height: 38px; }\n.derp-olda .derp-home-filter-panel .derp-hint { margin: 12px 0 0; line-height: 1.7; }\n.derp-olda .derp-kpis { margin-bottom: 18px; padding: 18px 0; border-radius: 12px; }\n.derp-olda .derp-kpis section { padding: 0 18px; }\n.derp-olda .derp-kpis strong { font-size: 28px; margin: 8px 0 4px; }\n.derp-olda .derp-home-grid { grid-template-columns: minmax(0,3fr) minmax(0,2fr); gap: 0 18px; }\n.derp-olda .derp-home-grid .derp-card { display: flex; flex-direction: column; }\n.derp-olda .derp-home-grid .derp-card > :is(.derp-table-wrap,.derp-distribution) { flex: 1; }\n.derp-olda .derp-home-grid .derp-table { min-width: 0; }\n.derp-olda .derp-home-grid .derp-pagination { display: none; }\n.derp-olda .derp-home-grid .derp-pagination:has(button:not(:disabled)) { display: flex; }\n.derp-olda .derp-home-grid .derp-card-title .derp-button { padding: 0; min-height: 30px; border: 0; color: var(--derp-blue); background: transparent; }\n.derp-olda .derp-table th { background: var(--dsw-alias-bg-module-platform); font-weight: 500; }\n.derp-olda .derp-table tr.selected td { background: var(--dsw-alias-interactive-bg-active); }\n.derp-olda .derp-empty { flex: 1; min-height: 180px; gap: 12px; text-align: center; }\n.derp-olda .derp-empty strong { display: block; color: var(--derp-ink); font-size: 14px; }\n.derp-olda .derp-empty small { display: block; margin-top: 6px; font-size: 12px; color: var(--derp-muted); }\n.derp-olda .derp-empty-icon { color: var(--dsw-alias-label-tertiary); opacity: .55; }\n.derp-olda .derp-empty-trend { display: flex; flex: 1; min-height: 240px; border-bottom: 1px solid var(--derp-line); background: repeating-linear-gradient(to top,transparent 0,transparent 58px,var(--derp-line) 59px,transparent 60px); }\n.derp-olda .derp-empty-trend .derp-empty { width: 100%; background: color-mix(in srgb,var(--derp-card) 70%,transparent); }\n.derp-olda .derp-world-clock { margin: 0; min-width: 0; }\n.derp-olda .derp-world-clock > .derp-toolbar { gap: 14px; justify-content: flex-start; }\n.derp-olda .derp-clock-chip { padding: 0; gap: 6px; border: 0; background: transparent; font-size: 12px; }\n.derp-olda .derp-world-clock > .derp-toolbar > .derp-button { min-height: 30px; padding: 0; border: 0; color: var(--derp-muted); background: transparent; }\n.derp-olda .derp-clock-options { top: calc(100% + 8px); width: min(330px,100%); min-width: 220px; max-height: 55dvh; overflow-y: auto; padding: 18px; box-shadow: 0 12px 30px color-mix(in srgb,var(--derp-ink) 12%,transparent); }\n.derp-olda .derp-source-banner { margin: 12px 24px 0; background: var(--dsw-alias-bg-module-platform); border-color: var(--derp-line); color: var(--derp-muted); }\n.derp-olda .derp-calendar .today { background: var(--dsw-alias-interactive-bg-active); }\n.derp-olda .derp-calendar .derp-button { color: var(--derp-blue); background: var(--dsw-alias-bg-module-platform); }\n.derp-olda .derp-card :is(.derp-product-hint,.derp-reference-steps,.derp-product-note,.derp-reference-toolbar) { background: var(--dsw-alias-bg-module-platform); }\nbody:has(.derp-olda) .ecw-navigation .ecw-nav-row[aria-current="page"] { color: var(--dsw-alias-brand-primary); background: color-mix(in srgb,var(--dsw-alias-brand-primary) 9%,var(--dsw-specific-sidebar-fill)); box-shadow: inset 2px 0 var(--dsw-alias-brand-primary); }\n@media (hover:hover) {\n  .derp-olda .derp-button:hover:not(:disabled) { border-color: var(--derp-blue); filter: none; }\n  .derp-olda .derp-button.primary:hover:not(:disabled) { background: var(--dsw-alias-button-primary-hover); }\n  .derp-olda .derp-table tr:hover td { background: var(--dsw-alias-interactive-bg-hover); }\n}\n@media (max-width:1350px) {\n  .derp-olda .derp-home-filters { grid-template-columns: repeat(4,minmax(0,1fr)); }\n  .derp-olda .derp-header-description { display: none; }\n  .derp-olda .derp-home-grid { grid-template-columns: minmax(0,3fr) minmax(0,2fr); }\n  .derp-olda .derp-title-row { align-items: flex-start; }\n  .derp-olda .derp-heading-actions { margin-left: auto; }\n}\n@media (max-width:1000px) {\n  .derp-olda .derp-home-grid { grid-template-columns: minmax(0,1fr); }\n  .derp-olda .derp-kpis { grid-auto-flow: row; grid-template-columns: repeat(3,minmax(0,1fr)); row-gap: 18px; }\n  .derp-olda .derp-kpis section:nth-child(3n) { border-right: 0; }\n}\n@media (max-width:720px) {\n  .derp-olda .derp-header { padding: 16px 16px 8px; gap: 12px; }\n  .derp-olda .derp-brand { font-size: 22px; }\n  .derp-olda .derp-header > .derp-button { font-size: 13px; padding: 6px 10px; margin-left: auto; }\n  .derp-olda .derp-global-search { order: 3; flex: auto; width: 100%; min-width: 0; margin-left: 0; }\n  .derp-olda .derp-global-search input { font-size: 14px; }\n  .derp-olda .derp-search-results { right: 0; width: 100%; }\n  .derp-olda .derp-business-nav { margin: 0 16px; gap: 20px; }\n  .derp-olda .derp-content { padding: 20px 16px; }\n  .derp-olda h1 { font-size: 26px; }\n  .derp-olda .derp-heading-actions { width: 100%; gap: 12px; margin-left: 0; }\n  .derp-olda .derp-world-clock { width: 100%; }\n  .derp-olda .derp-clock-options { width: min(330px,100%); min-width: 0; }\n  .derp-olda .derp-home-filters { grid-template-columns: repeat(2,minmax(0,1fr)); }\n  .derp-olda .derp-home-filter-panel { padding: 14px; }\n  .derp-olda .derp-home-filters .derp-field:last-child { grid-column: 1 / -1; }\n  .derp-olda .derp-kpis { grid-template-columns: repeat(2,minmax(0,1fr)); }\n  .derp-olda .derp-kpis section { padding: 0 14px; }\n  .derp-olda .derp-kpis section:nth-child(3n) { border-right: 1px solid var(--derp-line); }\n  .derp-olda .derp-kpis section:nth-child(2n) { border-right: 0; }\n  .derp-olda .derp-card { padding: 16px; }\n  .derp-olda .derp-page-tabs { padding-left: 16px; padding-right: 16px; }\n}\n';

// src/client/BusinessNavigation.jsx
var groups = businessNavigation();
function BusinessNavigation({ target, go, t }) {
  return /* @__PURE__ */ react_localized_default.createElement("nav", { className: "derp-business-nav", "aria-label": t("ERP 主导航") }, /* @__PURE__ */ react_localized_default.createElement("button", { type: "button", "data-nav": "home", className: target.module === "home" ? "active" : "", "aria-current": target.module === "home" ? "page" : void 0, onClick: () => go({ module: "home", route: "home" }) }, t("经营总览")), groups.map((group) => {
    const active = group.items.some((item) => item.target.module === target.module && (!item.target.scope || item.target.scope === target.scope));
    if (group.items.length === 1) return /* @__PURE__ */ react_localized_default.createElement("button", { key: group.id, type: "button", className: active ? "active" : "", "aria-current": active ? "page" : void 0, onClick: () => go(group.items[0].target) }, t(group.title));
    return /* @__PURE__ */ react_localized_default.createElement("select", { key: group.id, "aria-label": t(group.title), "aria-current": active ? "page" : void 0, className: active ? "active" : "", "data-nav-group": group.id, value: "", onChange: (event) => {
      const item = group.items.find((entry) => entry.id === event.target.value);
      if (item) go(item.target);
    } }, /* @__PURE__ */ react_localized_default.createElement("option", { value: "", disabled: true }, t(group.title)), group.items.map((item) => /* @__PURE__ */ react_localized_default.createElement("option", { key: item.id, value: item.id }, t(item.title))));
  }));
}

// src/client/WorldClock.jsx
var clockZones = [["Asia/Tokyo", "日本"], ["Asia/Shanghai", "北京"], ["Europe/Berlin", "中欧"], ["Europe/London", "英国"], ["America/New_York", "美东"], ["America/Los_Angeles", "太平洋"]];
function WorldClock({ settings = {}, mutate, disabled = false }) {
  const [now, setNow] = (0, react_localized_exports.useState)(/* @__PURE__ */ new Date()), [open, setOpen] = (0, react_localized_exports.useState)(false), [selected, setSelected] = (0, react_localized_exports.useState)([]), [error, setError] = (0, react_localized_exports.useState)("");
  const saved = settings.timeZones || ["Asia/Shanghai", "Europe/London", "America/New_York"];
  (0, react_localized_exports.useEffect)(() => {
    const timer = setInterval(() => setNow(/* @__PURE__ */ new Date()), 1e3);
    return () => clearInterval(timer);
  }, []);
  return /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-world-clock", onKeyDown: (event) => {
    if (event.key === "Escape") {
      setOpen(false);
      event.currentTarget.querySelector("button")?.focus();
    }
  }, onBlur: (event) => {
    if (!event.currentTarget.contains(event.relatedTarget)) setOpen(false);
  } }, /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-toolbar" }, saved.map((zone) => {
    const label = clockZones.find((z) => z[0] === zone)?.[1] || zone;
    return /* @__PURE__ */ react_localized_default.createElement("span", { className: "derp-clock-chip", key: zone }, /* @__PURE__ */ react_localized_default.createElement("span", null, label), /* @__PURE__ */ react_localized_default.createElement("time", { dateTime: now.toISOString() }, new Intl.DateTimeFormat("zh-CN", { timeZone: zone, month: "2-digit", day: "2-digit", hour: "2-digit", minute: "2-digit", hourCycle: "h23" }).format(now)));
  }), /* @__PURE__ */ react_localized_default.createElement(Button, { disabled, "aria-expanded": open, onClick: () => {
    setSelected(saved);
    setOpen(!open);
    setError("");
  } }, "时钟设置")), open && /* @__PURE__ */ react_localized_default.createElement("section", { className: "derp-clock-options" }, /* @__PURE__ */ react_localized_default.createElement("p", null, "最多选择5个地区，自动采用当地夏令时。"), clockZones.map(([zone, label]) => /* @__PURE__ */ react_localized_default.createElement("label", { key: zone }, /* @__PURE__ */ react_localized_default.createElement("input", { type: "checkbox", checked: selected.includes(zone), disabled: selected.length >= 5 && !selected.includes(zone), onChange: (e) => setSelected(e.target.checked ? [...selected, zone] : selected.filter((z) => z !== zone)) }), label)), error && /* @__PURE__ */ react_localized_default.createElement(ErrorBox, { error: { message: error }, onClose: () => setError("") }), /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-toolbar" }, /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => setOpen(false) }, "取消"), /* @__PURE__ */ react_localized_default.createElement(Button, { primary: true, disabled, onClick: async () => {
    try {
      if (await mutate({ type: "settings", settings: { ...settings, timeZones: selected } }, { throwOnError: true })) setOpen(false);
    } catch (e) {
      setError(e.message);
    }
  } }, "保存时钟"))));
}

// src/client/App.jsx
var defaultData = { business: { revision: 0 }, cache: { stores: {} }, settings: { storeIds: [], syncIntervalMinutes: 0 }, sync: {} };
var home = { module: "home", route: "home" };
function ERPPage({ api, t = (label) => label, controllerRef }) {
  const [data, setData] = (0, react_localized_exports.useState)(defaultData), [loaded, setLoaded] = (0, react_localized_exports.useState)(false), [target, setTarget] = (0, react_localized_exports.useState)(home), [tabs, setTabs] = (0, react_localized_exports.useState)([home]), [drafts, setDrafts] = (0, react_localized_exports.useState)({}), [busy, setBusy] = (0, react_localized_exports.useState)(false), [error, setError] = (0, react_localized_exports.useState)(null), [notice, setNotice] = (0, react_localized_exports.useState)(""), [query, setQuery] = (0, react_localized_exports.useState)("");
  const navigation = (0, react_localized_exports.useRef)({ key: routeKey(home), generation: 0 }), generation = navigation.current.generation;
  const isCurrent = () => alive.current && generation === navigation.current.generation;
  const selectTarget = (next) => {
    const nextKey = routeKey(next);
    if (nextKey !== navigation.current.key) {
      navigation.current = { key: nextKey, generation: navigation.current.generation + 1 };
      setError(null);
      setNotice("");
    }
    setTarget(next);
  };
  const latest = (0, react_localized_exports.useRef)(data), abort = (0, react_localized_exports.useRef)(null), alive = (0, react_localized_exports.useRef)(true), pending = (0, react_localized_exports.useRef)(0);
  latest.current = data;
  const responseOrder = (0, react_localized_exports.useRef)(0), installedOrder = (0, react_localized_exports.useRef)(0);
  const install = (snapshot, order = 0) => {
    if (alive.current && snapshot?.business && snapshot?.cache) {
      if (order < installedOrder.current && snapshot.runtime?.instanceId !== latest.current.runtime?.instanceId) return snapshot;
      installedOrder.current = Math.max(order, installedOrder.current);
      const next = mergeSnapshot(latest.current, snapshot);
      latest.current = next;
      setData(next);
      setLoaded(true);
    }
    return snapshot;
  };
  const call = async (method, payload) => {
    const order = ++responseOrder.current;
    if (isCurrent()) {
      setError(null);
      setBusy(true);
      if (method === "mutate") setNotice("");
    }
    pending.current++;
    try {
      const result = await api.call(method, payload, abort.current?.signal);
      if (["read", "mutate", "sync"].includes(method)) install(result, order);
      return result;
    } catch (err) {
      if (isCurrent() && !abort.current?.signal.aborted) setError({ code: err.code, message: err.message || String(err), details: err.details });
      throw err;
    } finally {
      pending.current--;
      if (alive.current) setBusy(pending.current > 0);
    }
  };
  const reload = async () => {
    try {
      await call("read", {});
    } catch {
    }
  };
  (0, react_localized_exports.useEffect)(() => {
    const controller = new AbortController(), order = ++responseOrder.current, loadGeneration = navigation.current.generation;
    abort.current = controller;
    alive.current = true;
    setBusy(true);
    api.call("read", {}, controller.signal).then((snapshot) => install(snapshot, order)).catch((err) => {
      if (!controller.signal.aborted && loadGeneration === navigation.current.generation) setError({ code: err.code, message: err.message || String(err) });
    }).finally(() => {
      if (!controller.signal.aborted) setBusy(pending.current > 0);
    });
    return () => {
      alive.current = false;
      controller.abort();
    };
  }, [api]);
  const go = (route, entity) => {
    if (!isCurrent()) return;
    const next = normalizeRoute(typeof route === "string" ? { ...target, route, entity } : route), key2 = routeKey(next);
    setTabs((old) => old.some((tab) => routeKey(tab) === key2) ? old : [...old, next]);
    selectTarget(next);
    setQuery("");
  };
  const mutateThrow = async (operation) => {
    const snapshot = await call("mutate", { expectedInstanceId: latest.current.runtime?.instanceId, expectedRevision: latest.current.business.revision, expectedSettingsRevision: latest.current.settings.revision ?? 0, operation, requestId: uid("request") });
    if (isCurrent()) setNotice("已保存到本地");
    return snapshot;
  };
  const mutate = async (operation, options = {}) => {
    try {
      return await mutateThrow(operation);
    } catch (error2) {
      if (options.throwOnError) throw error2;
      return false;
    }
  };
  const key = routeKey(target), draft = drafts[key] || {}, setDraft = (next) => {
    if (!isCurrent()) return;
    setDrafts((old) => ({ ...old, [key]: typeof next === "function" ? next(old[key] || {}) : next }));
  };
  const close = (tab) => {
    const id = routeKey(tab);
    if (tab.module === "home") return;
    const next = tabs.filter((t2) => routeKey(t2) !== id);
    setTabs(next);
    if (key === id) selectTarget(next[next.length - 1] || home);
  };
  (0, react_localized_exports.useImperativeHandle)(controllerRef, () => ({ navigate: go, routes, snapshot: () => latest.current, target, drafts, tabs }), [target, drafts, tabs]);
  const info = routeInfo(target), common = { ...target, business: data.business, cache: data.cache, settings: data.settings, sync: data.sync, mutate, go, draft, setDraft, call };
  let page;
  if (target.module === "home") page = /* @__PURE__ */ react_localized_default.createElement(HomePage, { ...common });
  else if (target.module === "products") page = /* @__PURE__ */ react_localized_default.createElement(ProductsPage, { ...common });
  else if (target.module === "procurement") page = /* @__PURE__ */ react_localized_default.createElement(ProcurementPage, { ...common });
  else if (["inventory", "warehouse"].includes(target.module)) page = /* @__PURE__ */ react_localized_default.createElement(WarehousesPage, { ...common });
  else if (["orders", "fba"].includes(target.module)) page = /* @__PURE__ */ react_localized_default.createElement(PlatformPage, { ...common });
  else if (target.module === "logistics") page = /* @__PURE__ */ react_localized_default.createElement(LogisticsPage, { ...common, mutate: mutateThrow, calculate: (payload) => call("calculate", payload) });
  else if (target.module === "settings") page = /* @__PURE__ */ react_localized_default.createElement(SettingsPage, { ...common, call });
  else page = /* @__PURE__ */ react_localized_default.createElement(Empty, null, "页面未找到");
  const results = query.trim() ? [
    ...(data.business.products || []).filter((p) => !p.archivedAt).map((p) => ({ title: p.name, subtitle: p.sku, target: { module: "products", route: "product-detail", entity: p.id } })),
    ...(data.business.suppliers || []).filter((p) => !p.archivedAt).map((p) => ({ title: p.name, subtitle: p.code, target: { module: "procurement", route: "supplier-detail", entity: p.id } })),
    ...(data.business.purchases || []).map((p) => ({ title: p.number || p.id, subtitle: "采购单", target: { module: "procurement", route: "purchase-detail", entity: p.id } })),
    ...routes.map((r) => ({ system: true, title: r.title, subtitle: r.module === "settings" ? "连接设置" : `${r.level}级页面`, target: { module: r.module, route: r.id, ...["warehouse", "inventory"].includes(r.module) ? { scope: "local" } : r.module === "fba" ? { scope: "overseas" } : {} } }))
  ].filter((r) => `${r.title} ${r.subtitle}`.toLowerCase().includes(query.toLowerCase())).slice(0, 12) : [];
  return /* @__PURE__ */ react_localized_default.createElement(MediaContext.Provider, { value: api.call }, /* @__PURE__ */ react_localized_default.createElement(TranslationContext.Provider, { value: t }, /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp derp-olda", "aria-busy": busy }, /* @__PURE__ */ react_localized_default.createElement("style", null, style_default + olda_default), /* @__PURE__ */ react_localized_default.createElement("header", { className: "derp-header" }, /* @__PURE__ */ react_localized_default.createElement("button", { className: "derp-brand", onClick: () => go(home) }, t("跨境 ERP")), /* @__PURE__ */ react_localized_default.createElement("span", { className: "derp-header-description" }, t("商品、采购、库存与履约")), /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-global-search", onKeyDown: (event) => {
    if (event.key === "Escape") setQuery("");
  }, onBlur: (event) => {
    if (!event.currentTarget.contains(event.relatedTarget)) setQuery("");
  } }, /* @__PURE__ */ react_localized_default.createElement("input", { "aria-label": t("全局搜索"), placeholder: t("搜索产品 / SKU / 采购单 / 页面"), value: query, onChange: (e) => setQuery(e.target.value) }), query && /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-search-results" }, results.map((r, i) => /* @__PURE__ */ react_localized_default.createElement("button", { key: i, "data-erp-source": !r.system || void 0, onClick: () => go(r.target) }, /* @__PURE__ */ react_localized_default.createElement("b", null, r.system ? t(r.title) : r.title), /* @__PURE__ */ react_localized_default.createElement("small", null, t(r.subtitle || "")))), !results.length && /* @__PURE__ */ react_localized_default.createElement("p", null, t("没有匹配结果")))), /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: () => go({ module: "settings", route: "connection" }) }, t("连接与同步"))), /* @__PURE__ */ react_localized_default.createElement(BusinessNavigation, { ...{ target, go, t } }), data.runtime?.testData && /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-source-banner", role: "status" }, t("开发测试数据 · 重启后恢复固定样例，不连接外部接口")), /* @__PURE__ */ react_localized_default.createElement("section", { className: "derp-workspace" }, tabs.length > 1 && /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-page-tabs", role: "tablist", "aria-label": t("打开的页面") }, tabs.map((tab) => {
    const tabInfo = routeInfo(tab), tabKey = routeKey(tab), scope = tab.scope === "overseas" ? "海外" : tab.scope === "local" ? "本地" : "";
    return /* @__PURE__ */ react_localized_default.createElement("div", { key: tabKey, className: `derp-page-tab ${tabKey === key ? "active" : ""}` }, /* @__PURE__ */ react_localized_default.createElement("button", { role: "tab", "aria-selected": tabKey === key, onClick: () => selectTarget(tab), title: `${scope} ${t(tabInfo.title)} ${typeof tab.entity === "string" ? tab.entity : ""}` }, scope && /* @__PURE__ */ react_localized_default.createElement("em", null, t(scope)), t(tab.module === "home" ? "经营总览" : tabInfo.title), drafts[tabKey]?.form && /* @__PURE__ */ react_localized_default.createElement("i", { title: t("有表单草稿") }, "•")), tab.module !== "home" && /* @__PURE__ */ react_localized_default.createElement("button", { className: "derp-close", "aria-label": `${t("关闭")} ${t(tabInfo.title)}`, onClick: () => close(tab) }, "×"));
  })), /* @__PURE__ */ react_localized_default.createElement("main", { className: `derp-content${target.module === "home" ? " derp-overview" : ""}` }, /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-page-heading" }, target.module !== "home" && /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-breadcrumb" }, /* @__PURE__ */ react_localized_default.createElement("button", { onClick: () => go(home) }, t("首页")), /* @__PURE__ */ react_localized_default.createElement("span", null, "›"), info.parent && /* @__PURE__ */ react_localized_default.createElement(react_localized_default.Fragment, null, /* @__PURE__ */ react_localized_default.createElement("button", { onClick: () => go(info.parent) }, t(routes.find((r) => r.module === target.module && r.id === info.parent)?.title || "列表")), /* @__PURE__ */ react_localized_default.createElement("span", null, "›")), /* @__PURE__ */ react_localized_default.createElement("span", null, t(info.title))), /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-title-row" }, /* @__PURE__ */ react_localized_default.createElement("h1", null, t(target.module === "home" ? "经营总览" : info.title)), /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-heading-actions" }, target.module === "home" && /* @__PURE__ */ react_localized_default.createElement(WorldClock, { settings: data.settings, mutate, disabled: busy }), /* @__PURE__ */ react_localized_default.createElement(Button, { disabled: busy, onClick: reload }, t(busy ? "正在处理…" : "刷新数据"))))), error && /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-global-error" }, /* @__PURE__ */ react_localized_default.createElement(ErrorBox, { error, onClose: () => setError(null) }), error.code === "revision-conflict" && /* @__PURE__ */ react_localized_default.createElement(react_localized_default.Fragment, null, /* @__PURE__ */ react_localized_default.createElement(Button, { onClick: reload }, t("读取最新版本后重试")), /* @__PURE__ */ react_localized_default.createElement(Button, { disabled: busy, onClick: async () => {
    try {
      await call("read", {});
      if (alive.current) setDraft({});
    } catch {
    }
  } }, t("放弃当前草稿并读取最新记录")))), notice && /* @__PURE__ */ react_localized_default.createElement("div", { className: "derp-notice", role: "status" }, /* @__PURE__ */ react_localized_default.createElement("span", null, t(notice)), /* @__PURE__ */ react_localized_default.createElement("button", { "aria-label": t("关闭提示"), onClick: () => setNotice("") }, "×")), /* @__PURE__ */ react_localized_default.createElement("fieldset", { key, className: "derp-action-scope", disabled: busy, "aria-label": t("当前业务页面") }, page), /* @__PURE__ */ react_localized_default.createElement(OpeningReminders, { business: data.business, ...{ loaded, mutate, go } }))))));
}

// src/rpc-client.mjs
var methods = /* @__PURE__ */ new Set(["status", "read", "sync", "mutate", "calculate", "media", "store"]);
function createApi(connection, namespace = "local-erp") {
  return { async call(method, payload = {}, signal) {
    if (!methods.has(method)) throw Error("不支持此接口");
    let result;
    try {
      result = await connection.rpc.call("/api", namespace + "/" + method, payload, signal);
    } catch (cause) {
      if (namespace === RPC_NAMESPACE && /not found|404|unsupported|不支持|未注册/i.test(cause.message || "")) throw Object.assign(Error("ERP 前后端加载版本不一致，请在插件管理器更新并重新加载插件后再试"), { code: "plugin-version-mismatch" });
      throw cause;
    }
    if (namespace === RPC_NAMESPACE && method === "read" && result?.ok && result.value?.runtime?.protocol !== PROTOCOL_VERSION) throw Object.assign(Error("ERP 前后端协议不一致，请重新加载已更新插件"), { code: "plugin-version-mismatch" });
    if (result?.ok !== true) {
      const e = new Error(result?.error?.message || "请求失败");
      e.code = result?.error?.code || "invalid-response";
      e.details = result?.error?.details || {};
      throw e;
    }
    return result.value;
  } };
}

// src/locale.mjs
var phraseKeys = Object.freeze({
  "连接店铺或导入订单后查看趋势": "connectSalesHint",
  "暂无销售数据": "noSalesData",
  "暂无库存数据": "noInventoryData",
  "暂无订单数据": "noOrderData",
  "商品、采购、库存与履约": "workspaceDescription",
  "经营总览": "overview",
  "开发测试数据 · 重启后恢复固定样例，不连接外部接口": "developmentData",
  "放弃当前草稿并读取最新记录": "ui_discard_stale",
  " · 锁定 ": "ui_89f95619",
  " 个候选店铺。站点未知时需在采集页面验证；明确非美国站的店铺不进入同步选择。": "ui_71888b58",
  " 条": "ui_7151673a",
  " 条 · 20 条/页": "ui_f0f1d4d8",
  " 条记录通过校验": "ui_6b64a80f",
  " 项": "ui_58083e72",
  "Amazon · 美国站 · 平台只读缓存": "ui_814ac6e4",
  "CLI 配置名称": "ui_ca287a11",
  "CSV / TSV 内容": "ui_f221b7f3",
  "ERP 主导航": "ui_9f4529c1",
  "ERP数据.csv": "ui_fbe08882",
  "FBA 商品详情": "ui_fefb4f68",
  "FBA 库存": "ui_54c011a3",
  "FBA 库存明细": "ui_52df6543",
  "FBA 总库存": "ui_c84f07ea",
  "FBA 本地备注": "ui_cf85834b",
  "FBA库存.csv": "ui_4f08a811",
  "Node 可执行路径": "ui_0be82160",
  "SKU 库存详情": "ui_3b64a01c",
  "ziniao-cli 路径": "ui_fc8e81b9",
  "。利润不代表实际账单结算结果。": "ui_9259095f",
  "一": "ui_05615f1f",
  "一级页面": "ui_fe4ec95f",
  "三": "ui_0c616a24",
  "三级页面": "ui_ef8fa5b2",
  "上一页": "ui_5249fed6",
  "下一页": "ui_ff7f2051",
  "下载导入模板": "ui_e49dc52a",
  "不关联采购": "ui_71724cdf",
  "不可售": "ui_70f4ef61",
  "不指定仓位": "ui_56222d0d",
  "不支持的物流导入类型": "ui_3456593f",
  "业务日历": "ui_52155f2f",
  "业务管理": "ui_b5f8bcfb",
  "业务类型": "ui_80a89cd2",
  "买家留言": "ui_39c63812",
  "二": "ui_89609beb",
  "二级页面": "ui_261984b3",
  "五": "ui_9160a883",
  "产品列表": "ui_9222951a",
  "产品列表.csv": "ui_d44a25e4",
  "产品名称": "ui_03c7f938",
  "产品总数": "ui_a5630fde",
  "产品数量": "ui_39d69320",
  "产品档案": "ui_7b193cae",
  "产品管理": "ui_8d13b99e",
  "产品类型": "ui_6b9cca83",
  "产品详情": "ui_d9749f14",
  "产品配对": "ui_15af4ef3",
  "今日": "ui_6c5afbe8",
  "仓位": "ui_e827c43d",
  "仓位作业记录": "ui_925f88dc",
  "仓位列表": "ui_d6f73dc2",
  "仓位名称": "ui_22923d20",
  "仓位库存": "ui_e8c1c436",
  "仓位管理": "ui_cf27c7d6",
  "仓位类型": "ui_81ec763b",
  "仓位编码": "ui_ff2c6910",
  "仓位详情": "ui_5915554c",
  "仓储费": "ui_b4ac7b85",
  "仓库": "ui_2a415c23",
  "仓库列表": "ui_0298445c",
  "仓库列表.csv": "ui_7030dee6",
  "仓库名称": "ui_667ecd6e",
  "仓库库存详情": "ui_2249da0d",
  "仓库数量": "ui_ec666492",
  "仓库明细": "ui_c75a78c3",
  "仓库流水": "ui_8129b676",
  "仓库状态": "ui_dee6bb8a",
  "仓库管理": "ui_f6b09ae0",
  "仓库管理入口": "ui_213e4af4",
  "仓库编码": "ui_825e292a",
  "仓库负责人": "ui_4f00625d",
  "付款时间": "ui_8869e219",
  "付款状态": "ui_9bbdca22",
  "付款记录": "ui_ec4771ac",
  "付款金额": "ui_00b9f219",
  "代码": "ui_fc4d6029",
  "代码已存在": "ui_d006ef89",
  "位置层级": "ui_fd2f2465",
  "低库存提醒": "ui_54a88804",
  "作业 SKU": "ui_a298d59e",
  "作业仓位": "ui_5fe9a537",
  "作业仓库": "ui_a604d669",
  "作业数量": "ui_42c4fc62",
  "作业记录": "ui_1ec1bc64",
  "使用模板的英文列名。按 ID 或代码更新已有资料；全部记录通过校验后一次保存，最多 1000 条。渠道 carrierId 填写已存在物流商的 ID（可在物流商导出中查看）。": "ui_3bb7b8ce",
  "例如颜色、容量、规格组合": "ui_a9c0e270",
  "供应商": "ui_f9749f04",
  "供应商仓库": "ui_fb24bb12",
  "供应商代码": "ui_e935a42c",
  "供应商列表": "ui_fe0b9f13",
  "供应商列表.csv": "ui_8281ca61",
  "供应商名称": "ui_962c6ac1",
  "供应商总数": "ui_9af48167",
  "供应商状态": "ui_52d2b395",
  "供应商管理": "ui_46ae243b",
  "供应商详情": "ui_9520b1b9",
  "供应商采购记录": "ui_7c279aa3",
  "保存": "ui_ad5b82b0",
  "保存 FBA 本地资料": "ui_56586d26",
  "保存中…": "ui_9b95e293",
  "保存产品": "ui_9ad3941c",
  "保存仓位": "ui_e020b8fc",
  "保存仓库": "ui_9608a77e",
  "保存付款记录": "ui_9e279cc9",
  "保存供应商": "ui_5432077b",
  "保存品牌": "ui_1e39467d",
  "保存在途记录": "ui_7ea6e6bb",
  "保存备注与标记": "ui_72890edc",
  "保存库存快照": "ui_4dbaccdd",
  "保存待提交单据": "ui_379896dc",
  "保存本地订单费用": "ui_82b73a1c",
  "保存测算方案": "ui_c586e80b",
  "保存资料": "ui_416bb95f",
  "保存连接设置": "ui_0cf0fcd5",
  "保存配对": "ui_ae666f1a",
  "保存采购单": "ui_9d6aa587",
  "保存预警设置": "ui_9ca6bb9a",
  "停用": "ui_18411489",
  "停用产品": "ui_e0a01331",
  "停用供应商": "ui_dfbddf60",
  "停用或锁定原因": "ui_9e53792d",
  "允许的 SKU、批次混放及商品范围": "ui_7e010089",
  "入库": "ui_9ac90809",
  "入库中": "ui_ced96aac",
  "入库单": "ui_06fad1d4",
  "入库单详情": "ui_08774909",
  "入库时间": "ui_5df277db",
  "全局搜索": "ui_05eb990b",
  "全部": "ui_5e6558ad",
  "全部币种": "ui_b7b3092b",
  "全部状态": "ui_4292c180",
  "六": "ui_e8562c78",
  "共 ": "ui_1fc5f034",
  "关联业务": "ui_fe62306b",
  "关联中的物流商或渠道需要先解除关联，才能删除。": "ui_c54bc9a1",
  "关联产品": "ui_c87013fa",
  "关联单据": "ui_2e8c75a1",
  "关联平台商品": "ui_66fb4454",
  "关联物流渠道": "ui_5f7d0059",
  "关联采购单": "ui_64a8f7b9",
  "关闭": "ui_39b523bd",
  "关闭提示": "ui_d0596657",
  "其他费用": "ui_bf8d5cdc",
  "净利润": "ui_4572cfec",
  "净利率 / ROI": "ui_47df8c5c",
  "出入库工作台": "ui_3c878410",
  "出入库工作台三级菜单": "ui_e6350f17",
  "出库": "ui_3225c61a",
  "出库单": "ui_402a0b5d",
  "出库单详情": "ui_9970b42c",
  "分类": "ui_caf6d5a6",
  "列表": "ui_e4560cda",
  "创建仓库": "ui_a7a2224e",
  "创建关联入库单": "ui_1916f14e",
  "创建时间": "ui_512fc902",
  "创建第一个产品": "ui_e561572a",
  "创建第一个仓库": "ui_5a787780",
  "创建第一个供应商": "ui_0b5eb3b1",
  "创建第一个入库单": "ui_33ca3f65",
  "创建第一个出库单": "ui_27e3ce2c",
  "创建第一个品牌": "ui_8b854a3f",
  "创建第一个收货单": "ui_b0da820c",
  "创建第一个盘点单": "ui_dda7da70",
  "创建第一个采购单": "ui_729e03a9",
  "创建采购单": "ui_ec647f97",
  "删除": "ui_ea8d5381",
  "到货登记": "ui_62205c4b",
  "到货登记只记录实收数量。库存由本地仓库入库单确认后增加。": "ui_34d5abfe",
  "到货记录": "ui_917567d7",
  "到货量": "ui_3aa57c75",
  "刷新数据": "ui_c6d4f318",
  "勾选筛选结果": "ui_f88b97df",
  "包装宽度 cm": "ui_8d7bf85c",
  "包装尺寸": "ui_1ad22505",
  "包装尺寸宽 (cm)": "ui_c06e561f",
  "包装尺寸长 (cm)": "ui_c2dae24d",
  "包装尺寸高 (cm)": "ui_c01e5afe",
  "包装毛重 kg": "ui_39e9adb3",
  "包装长度 cm": "ui_73b63aa6",
  "包装高度 cm": "ui_76bc13ff",
  "单件金额": "ui_187da88c",
  "单价": "ui_43b5b5c5",
  "单位": "ui_f9b86747",
  "单品净重": "ui_db7307bc",
  "单品净重 (kg)": "ui_3978cd95",
  "单品尺寸": "ui_e57798d9",
  "单品尺寸宽 (cm)": "ui_684d9d43",
  "单品尺寸长 (cm)": "ui_25131f31",
  "单品尺寸高 (cm)": "ui_b768440a",
  "单品毛重": "ui_63bf757f",
  "单品毛重 (kg)": "ui_0dbc6f38",
  "单据号": "ui_abb7a8f7",
  "单据备注": "ui_429c2cfd",
  "单据库存流水": "ui_8d400e24",
  "单据类型": "ui_ae5411c8",
  "单据详情": "ui_78df6783",
  "占用状态": "ui_5a0e0ca8",
  "原生插件 · 本地持久化": "ui_f2e89ab2",
  "发货时间": "ui_7cde3f33",
  "发货类型": "ui_5eafcb1f",
  "取消": "ui_949856b3",
  "变更前": "ui_f0be9bec",
  "变更后": "ui_b3b4c9e5",
  "变更数量": "ui_145d303c",
  "只读同步": "ui_32062d2d",
  "可售量": "ui_96a2ea8d",
  "可用 ": "ui_1bae2586",
  "可用库存": "ui_c84f1981",
  "可用量": "ui_c76115b7",
  "可直接填写真实美国站店铺 ID，无需先连接 CLI": "ui_a4b8255d",
  "合计金额": "ui_5d812cfc",
  "同步店铺": "ui_97a430e7",
  "同步开始日期": "ui_2bf2d833",
  "同步或导入 FBA 库存": "ui_c7f566a3",
  "同步或导入销售订单": "ui_bab63254",
  "同步数据": "ui_f3cf0120",
  "同步时间": "ui_7bf5c8c0",
  "同步状态": "ui_360c4eaf",
  "同步结束日期": "ui_78937f3c",
  "同步缓存状态": "ui_f4dd0b94",
  "同步错误": "ui_3967cc72",
  "名称": "ui_40dd92f8",
  "名称和代码不能为空": "ui_d22852f6",
  "启用": "ui_1495a3c2",
  "启用供应商": "ui_d36c6941",
  "启用品牌": "ui_84f7b2af",
  "品名 / SKU": "ui_104bc8eb",
  "品牌": "ui_89f4b900",
  "品牌产品": "ui_4b5455ac",
  "品牌关联产品": "ui_ad53d013",
  "品牌列表": "ui_b681b967",
  "品牌列表.csv": "ui_4957f805",
  "品牌名称": "ui_26c4ea85",
  "品牌总数": "ui_68c9ba43",
  "品牌所有者": "ui_bd47b32a",
  "品牌状态": "ui_db1aab39",
  "品牌详情": "ui_446a1275",
  "品牌说明": "ui_89820c56",
  "售价": "ui_34fb0e72",
  "售价、收入、折扣使用售价币种；所有固定成本使用成本币种。平台百分比按折扣后的收入计算。": "ui_c298c2cd",
  "售价币种": "ui_eda8888c",
  "售后成本": "ui_426380f1",
  "商品": "ui_6edb7c68",
  "商品 / SKU": "ui_293463a8",
  "商品信息": "ui_c4bbf48c",
  "商品名称": "ui_4878549d",
  "商品成本": "ui_ccb5778c",
  "商品排行": "ui_75e7ab66",
  "四": "ui_5e53c03a",
  "固定费用": "ui_35e0aa04",
  "国家": "ui_09c22eba",
  "在售": "ui_92e52bbb",
  "在售产品": "ui_46033c4f",
  "在库总量": "ui_44320dee",
  "在库数量": "ui_7c62ffe1",
  "在途": "ui_5e0e5db9",
  "在途 SKU": "ui_5f0f75b4",
  "在途数量": "ui_dc5bb12c",
  "在途明细": "ui_bc813929",
  "在途明细.csv": "ui_f0ff549f",
  "在途状态": "ui_edf39194",
  "在途记录": "ui_fac2435a",
  "在途量": "ui_874bddc2",
  "地址": "ui_e0e9703d",
  "型号": "ui_485a1107",
  "城市": "ui_e59605a9",
  "处理中…": "ui_be1ed720",
  "备注": "ui_2834e28a",
  "备注与标记": "ui_ff3924f3",
  "复核暂存位": "ui_b4c81a95",
  "多属性产品": "ui_a83aa2a2",
  "头程费用": "ui_94873be1",
  "存储位": "ui_d32be6f0",
  "存放规则": "ui_3af23a3c",
  "安全库存": "ui_4e6ee337",
  "安全库存数量": "ui_b3c0dfbe",
  "安全库存设置": "ui_0ac5061f",
  "官方 CLI 入口路径": "ui_1a77d657",
  "实体仓本地记录": "ui_72ffc64c",
  "实盘数量": "ui_590603da",
  "实际销售额趋势": "ui_a09776cb",
  "实际销量排行": "ui_b4900b0f",
  "宽": "ui_b84c6ee8",
  "导入": "ui_d1330b7a",
  "导入 CSV / TSV": "ui_4fef524a",
  "导入 CSV / TSV 文件": "ui_d3f6c017",
  "导入与同步使用相同字段校验，店铺由上方选择。商品报表含 sku、asin、name；订单含 amazon-order-id、purchase-date、sku、quantity，可选 order-total (USD)；FBA 含 sku、asin、available、reserved、inbound。": "ui_c9c71ade",
  "导入平台 CSV 或 TSV": "ui_e7401f2e",
  "导入店铺 ID": "ui_cd8a2430",
  "导入文件超过 2 MB": "ui_df3477b4",
  "导入模板": "ui_8c00a09a",
  "导出": "ui_34321453",
  "导出 CSV": "ui_d9e9ec13",
  "导出当前结果": "ui_eced0750",
  "小计": "ui_8a93968d",
  "尚未同步平台数据": "ui_5e93a707",
  "层级": "ui_d361d086",
  "展开出入库单据": "ui_cb9c7455",
  "展开导航": "ui_c974dcea",
  "属性": "ui_531320d2",
  "履约费": "ui_56719a51",
  "州 / 城市": "ui_fa0cf0fc",
  "已付款": "ui_b6be6c2b",
  "已作废": "ui_d84d2b1c",
  "已保存": "ui_d0fcf500",
  "已保存到本地": "ui_7168458c",
  "已保存测算方案": "ui_4adb7a1b",
  "已保存配对": "ui_ccaf5e4a",
  "已删除": "ui_bee374d1",
  "已到货量": "ui_5a2fa085",
  "已到达": "ui_04810193",
  "已占用": "ui_7ef72385",
  "已发现 ": "ui_685dd3bc",
  "已发货": "ui_7d1f48b1",
  "已完成": "ui_00206a11",
  "已完整导入，所有记录一次保存": "ui_d5888424",
  "已有平台缓存": "ui_3d6e75e4",
  "已满": "ui_326d1e9c",
  "已用容量": "ui_d2a71ccf",
  "已载入方案；修改输入后请重新测算": "ui_ef39519a",
  "已选 ": "ui_b673405c",
  "已配对": "ui_69faa163",
  "已配对产品": "ui_c63fb837",
  "已配对平台商品": "ui_0a98e8c9",
  "币种": "ui_fedca253",
  "平台 SKU": "ui_da60df17",
  "平台产品配对": "ui_7253f158",
  "平台单号": "ui_bb72aeaa",
  "平台发货": "ui_5ba33666",
  "平台只读订单": "ui_4b794948",
  "平台商品": "ui_90d9c683",
  "平台商品标识": "ui_58a5c5be",
  "平台固定费用": "ui_d3acdfe3",
  "平台已提供费用": "ui_1f82a1cc",
  "平台标识": "ui_89b4913f",
  "平台订单字段只读。以下本地费用按订单币种维护，保存后不被平台同步覆盖。没有费用时不估造利润。": "ui_3af95747",
  "平台费率 %": "ui_80c3a5fd",
  "平台费用": "ui_b9c87d2f",
  "库位": "ui_c20b26fd",
  "库区": "ui_eb11b388",
  "库存 SKU": "ui_c65ec01f",
  "库存仓库": "ui_1577c45c",
  "库存分布": "ui_e28e8e41",
  "库存总量": "ui_b00d27a0",
  "库存批次数": "ui_f63e8044",
  "库存明细": "ui_61a0ed72",
  "库存明细.csv": "ui_da9053ec",
  "库存概览": "ui_a2126e84",
  "库存流水": "ui_cade2c0b",
  "库存流水.csv": "ui_6bac5369",
  "库存记录使用实体仓提供的数量维护。此页面不提供仓位和出入库单功能；FBA 库存来自平台只读同步。": "ui_768f57dd",
  "库存预警设置": "ui_a80fab44",
  "店铺": "ui_333d1d84",
  "店铺 / 平台": "ui_a01d1c18",
  "店铺 / 数据": "ui_63b1678d",
  "开发中": "ui_3a2a5f25",
  "开始日期": "ui_5d62764c",
  "开户银行": "ui_d5636432",
  "异常": "ui_f16297c7",
  "异常位": "ui_889ae13e",
  "当前业务页面": "ui_8a8c3b5b",
  "当前仓库库存": "ui_8d86d160",
  "当前库存": "ui_2ef9c7b6",
  "当前筛选范围": "ui_e0c0c916",
  "待下单": "ui_1cdbbc8c",
  "待到货": "ui_bf9628d5",
  "待到货量": "ui_b44563ee",
  "待发货": "ui_9fdb4eec",
  "待发运": "ui_cedd2be9",
  "待处理单据": "ui_72a26acd",
  "待提交": "ui_e5b2c6fc",
  "快照总量": "ui_684fe971",
  "快照锁定量": "ui_b4bd8ec5",
  "总库存": "ui_4f071cc9",
  "总量": "ui_b008e60f",
  "成本币种": "ui_cf74ef1f",
  "所属仓库": "ui_301f85a9",
  "手动同步与导入": "ui_1f786fa2",
  "手动输入运费": "ui_51f9c449",
  "手动运费（留空使用渠道）": "ui_4e84d49d",
  "打开的页面": "ui_7ea37091",
  "批次": "ui_8fe4bc4f",
  "批量产品状态": "ui_d8099144",
  "批量修改状态": "ui_f7534abd",
  "批量修改负责人": "ui_472f0f6c",
  "批量负责人": "ui_29d93553",
  "折扣": "ui_2fb62d4c",
  "拣货位": "ui_aa7080c6",
  "接口状态": "ui_36f57ed4",
  "接收中": "ui_6e59511d",
  "搜索产品 / SKU / 采购单 / 页面": "ui_0eb8572b",
  "搜索名称 / 代码 / 目的国": "ui_aafa57f9",
  "搜索当前列表": "ui_c20a8440",
  "搜索物流名称或代码": "ui_10e805ae",
  "搜索编号、名称或 SKU": "ui_7ba3e311",
  "撤销未保存修改": "ui_cff864bd",
  "操作": "ui_12068c8c",
  "操作人": "ui_96a3bb02",
  "操作失败，请重试": "ui_87aed705",
  "支付方式": "ui_428b413a",
  "收入合计": "ui_c85a971f",
  "收货与物流": "ui_49e96b3a",
  "收货人": "ui_4ddfa1f0",
  "收货单": "ui_bce82fad",
  "收货单详情": "ui_8780b3bc",
  "收货暂存位": "ui_d6ee1e17",
  "收货登记": "ui_41a94f89",
  "收货确认登记到货信息，不增加在库。": "ui_fd05552c",
  "数据同步完成": "ui_8d3282e4",
  "数据类型": "ui_55e5c049",
  "数量": "ui_c3224160",
  "文件超过 5 MB": "ui_3edeb1ce",
  "新增产品": "ui_1b65c3f7",
  "新增仓位": "ui_afde4aa7",
  "新增仓库": "ui_55f6ecf9",
  "新增供应商": "ui_9416e136",
  "新增入库单": "ui_7a606b52",
  "新增出库单": "ui_2578c137",
  "新增品牌": "ui_84468dbe",
  "新增多属性产品": "ui_ce1fa0f4",
  "新增收货单": "ui_da6db1d7",
  "新增盘点单": "ui_3ccad027",
  "新增配对": "ui_a0a23aa9",
  "新建方案": "ui_6233ecbe",
  "新建采购单": "ui_9cb6f84e",
  "方案已删除": "ui_ebcb9936",
  "日": "ui_609a9a60",
  "日历月份": "ui_9f044de9",
  "时间": "ui_b8b60087",
  "时间范围": "ui_c9175228",
  "明细 / 编辑": "ui_ffc67249",
  "显示平台提供的物流状态。插件不会通过此页面向亚马逊回传或确认发货。": "ui_661146e2",
  "普通产品": "ui_b85328d9",
  "暂无保存方案": "ui_1e2f6e63",
  "暂无关联渠道": "ui_7d5b8139",
  "暂无数据": "ui_18a08949",
  "暂无测算结果": "ui_4cfc9a4e",
  "暂无物流商，请添加或导入": "ui_89703b00",
  "暂无物流渠道，请添加或导入": "ui_851d0877",
  "更新时间": "ui_4be13f3b",
  "更新采购状态": "ui_26180e18",
  "最低计费重量 kg": "ui_6080f379",
  "最后同步": "ui_46e11da8",
  "最后成功时间": "ui_aa19c3b8",
  "最大容量": "ui_5b566f64",
  "最大容量 (件)": "ui_08f07985",
  "最近出入库单据": "ui_fffec5a7",
  "最近单据": "ui_0374d399",
  "最近同步进度": "ui_028d7824",
  "最近完成时间": "ui_9bf787ac",
  "有表单草稿": "ui_7da5cef3",
  "未找到 FBA 商品缓存": "ui_c11ffb7e",
  "未找到仓位": "ui_88f5f2ff",
  "未找到供应商": "ui_5ed5c6fe",
  "未找到此店铺的订单缓存": "ui_6bab8d8a",
  "未找到此范围的仓库": "ui_73c9ca58",
  "未找到该产品": "ui_50b38422",
  "未找到该单据": "ui_06eece59",
  "未找到该品牌": "ui_1243ace7",
  "未找到配对记录": "ui_80062032",
  "未找到采购单": "ui_32d02f3a",
  "未设置": "ui_3cd656f5",
  "未选渠道时使用材积系数 5000、0.5 kg 进位，运费需要手动填写。": "ui_527170d4",
  "未通过": "ui_ca036f06",
  "未配对": "ui_be43a40b",
  "未配置": "ui_530a4f9a",
  "本地": "ui_7fc8bc21",
  "本地 SKU": "ui_65ce6e4c",
  "本地 SKU 库存": "ui_dc2ec517",
  "本地产品档案": "ui_adfcd162",
  "本地仓库": "ui_6da7e2ff",
  "本地供应商资料": "ui_e0019357",
  "本地单位成本 (USD)": "ui_2f4fbf00",
  "本地备注": "ui_fd113d4e",
  "本地数据版本": "ui_f019d173",
  "本地渠道费率": "ui_e9a1bdb4",
  "本地维护物流资料与费率": "ui_6af3679e",
  "本地费用合计": "ui_bd7b839b",
  "本地费用后金额": "ui_59fef234",
  "本次付款金额": "ui_57c001b6",
  "本次到货数量": "ui_60b41ffe",
  "材积系数": "ui_ad9423a3",
  "材积系数和重量进位必须大于零，其余费率不能为负数": "ui_f9c19f22",
  "材积重": "ui_fb1bd617",
  "材质": "ui_f03cb5e5",
  "条码": "ui_13277ed7",
  "条码 / 二维码": "ui_598e7169",
  "来源": "ui_0a265550",
  "查看 SKU 库存": "ui_54a6db87",
  "查看三级单据列表 →": "ui_e021d1f7",
  "查看仓库库存": "ui_efc392a4",
  "查看库存明细": "ui_62b1d86e",
  "查看配对": "ui_1d46d8f7",
  "校验并导入": "ui_fa90d80d",
  "校验并预览": "ui_adb6ff2e",
  "核对当前 CLI 配置，不自动切换账号": "ui_2b3c0504",
  "检查 CLI / 授权 / Bridge": "ui_2a0930d8",
  "检查项目": "ui_a8871ba1",
  "模式": "ui_820cd159",
  "正在处理…": "ui_8c18508a",
  "正在读取…": "ui_a467a567",
  "每 15 分钟": "ui_1655665b",
  "每 30 分钟": "ui_0fe55790",
  "每 60 分钟": "ui_3ec2736b",
  "每 kg 费率": "ui_36532ae0",
  "汇率（CNY / USD）": "ui_05aad0c5",
  "没有匹配结果": "ui_f89dd1f2",
  "没有符合筛选条件的记录": "ui_61c75ac5",
  "流水记录由已确认单据生成，保留变更前、变更量与变更后数量。": "ui_f7d99c38",
  "测算名称": "ui_cfbf9e2a",
  "测算已完成，费率来自手动维护": "ui_32571191",
  "测算方案": "ui_f50ed476",
  "测算方案已保存": "ui_e3a68a01",
  "测算结果": "ui_ffebe400",
  "测算输入": "ui_7f28593b",
  "海外": "ui_f6a0d560",
  "海外 SKU 库存": "ui_065356d0",
  "海外仓": "ui_f1d51ac9",
  "海外仓不提供仓位管理": "ui_ab6cf85e",
  "海外仓不提供出入库功能": "ui_7808502d",
  "海外仓库": "ui_0cba99ae",
  "海外实体仓": "ui_defd11e8",
  "海外实体仓库存记录": "ui_62a0410c",
  "添加产品行": "ui_875a99f6",
  "添加供应商": "ui_b2c20985",
  "添加物流商": "ui_cc0bc15e",
  "添加物流渠道": "ui_cf2c0a95",
  "渠道名称": "ui_36828781",
  "渠道币种仅支持 CNY / USD": "ui_351ddc64",
  "渠道详情": "ui_6d8feaf9",
  "源数据": "ui_e2e70cf9",
  "物流": "ui_e733a35f",
  "物流单号": "ui_7b42d6eb",
  "物流商": "ui_0fcc695b",
  "物流商列表": "ui_b65bb124",
  "物流商名称": "ui_3f51bad6",
  "物流商总数": "ui_39bd62f0",
  "物流商管理": "ui_f7610718",
  "物流商编辑": "ui_c7af0152",
  "物流商详情": "ui_acf984e6",
  "物流商资料": "ui_098fff3c",
  "物流导入": "ui_1ecb47b4",
  "物流渠道": "ui_cadbd51a",
  "物流渠道 →": "ui_cc0c2b54",
  "物流渠道列表": "ui_75a9f3cd",
  "物流渠道总数": "ui_c8ea9339",
  "物流渠道编辑": "ui_8f87e52f",
  "物流渠道资料": "ui_ca6af5d9",
  "物流状态": "ui_be8500fe",
  "状态": "ui_ae49e298",
  "状态仅支持启用或停用": "ui_871eacaa",
  "状态已更新": "ui_d1cfcdea",
  "现结": "ui_c5fea0b4",
  "电话": "ui_6a016277",
  "留空使用宿主运行环境": "ui_007ad955",
  "登记人": "ui_f4e8c2ac",
  "登记付款": "ui_1c1f7be4",
  "登记到货": "ui_9fe520b7",
  "登记在途": "ui_0d3f6522",
  "登记时间": "ui_1cfc4ca4",
  "盘点单": "ui_f15d6cbd",
  "盘点单详情": "ui_53ae0bcc",
  "盘点调整": "ui_b9d7fcdd",
  "目的仓库": "ui_2d142825",
  "目的国": "ui_9b5da2d6",
  "确认入库单": "ui_d66dbac6",
  "确认出库单": "ui_a9650573",
  "确认删除": "ui_2f530b5b",
  "确认删除此记录？": "ui_48c7f94b",
  "确认删除物流资料": "ui_2568e12e",
  "确认到货登记": "ui_a23889fd",
  "确认单据会同时更新库存与库存流水。重复确认不会重复记账。": "ui_849169d4",
  "确认后按实盘数量生成差异流水。": "ui_a9263187",
  "确认导入": "ui_f89b6a04",
  "确认收货单": "ui_7e5ebf53",
  "确认时间": "ui_24632c1d",
  "确认盘点单": "ui_71eac463",
  "移除": "ui_1afb50da",
  "税费": "ui_c3265378",
  "空闲": "ui_95eba18d",
  "站点": "ui_49eb8357",
  "站点待验证": "ui_2f2fb6fd",
  "筛选物流状态": "ui_8e69813a",
  "管理状态": "ui_62a9b93b",
  "类型": "ui_26640f43",
  "粘贴带表头的真实平台导出数据": "ui_8dc5ce21",
  "级别": "ui_32791e97",
  "组合产品": "ui_7c823a69",
  "结束日期": "ui_476d405b",
  "结果": "ui_5ea7759a",
  "结算描述": "ui_151d6530",
  "结算方式": "ui_03eaec17",
  "维护库存快照": "ui_3880bf48",
  "缓存条数": "ui_f16dda77",
  "编辑": "ui_607348a8",
  "编辑供应商": "ui_7e12f873",
  "编辑记录": "ui_a5db4a27",
  "编辑资料": "ui_e94502a7",
  "编辑采购单": "ui_35c76f7f",
  "美国站": "ui_4df44367",
  "美国站平台商品为只读缓存。本地 SKU 配对按店铺和平台商品标识分别保存。": "ui_fcb21f9d",
  "联系人": "ui_fe92c456",
  "联系电话": "ui_0ae7ea8e",
  "自动同步": "ui_1e614294",
  "自发货": "ui_831401d9",
  "自定义时间": "ui_0341a526",
  "营销成本": "ui_8191e7b4",
  "营销费用": "ui_323681c9",
  "补货提醒": "ui_6f67eda7",
  "覆盖范围": "ui_058f10ea",
  "规格属性": "ui_1110c49a",
  "规模": "ui_c26e4d36",
  "解除配对": "ui_8ca4f2ac",
  "计算费用": "ui_c695f2a0",
  "计费重": "ui_b1992126",
  "计费重＝包装毛重、材积重、最低计费重的最大值，向上按重量进位。请填写你实际维护的费率。": "ui_cad3c7c9",
  "订单": "ui_18b9e550",
  "订单商品明细": "ui_17fcc0c9",
  "订单开始日期": "ui_19de96a9",
  "订单标记": "ui_e6db889f",
  "订单状态": "ui_ebe60ae9",
  "订单结束日期": "ui_d2fdf37e",
  "订单详情": "ui_290a67c5",
  "订单费用": "ui_fe4c93d9",
  "订单金额": "ui_10884c8a",
  "订购时间": "ui_bf4d7f7a",
  "记录不存在或已删除": "ui_fdb2ae81",
  "详情": "ui_78269554",
  "详情 / 确认": "ui_12c67c81",
  "详情 / 编辑": "ui_886a44c2",
  "说明": "ui_d2d9f1d7",
  "请先测算当前输入": "ui_58c2ed94",
  "请填写完整计费规则和费率": "ui_bbc9b905",
  "请填写测算名称": "ui_6fa05a29",
  "请选择": "ui_0bb6d50c",
  "请选择 CSV / TSV 文件或粘贴内容": "ui_25dbed83",
  "请选择 SKU": "ui_a650e99d",
  "请选择仓库": "ui_b6b792ba",
  "请选择已存在的物流商": "ui_52164c0a",
  "请选择平台商品": "ui_022b81f6",
  "请选择店铺": "ui_dee80e21",
  "请选择物流商": "ui_a45010d4",
  "请选择美国站店铺": "ui_735801d5",
  "请选择采购单": "ui_18a03b73",
  "请选择，或手动填写运费": "ui_93d4b02a",
  "读取已授权店铺": "ui_b5d105de",
  "读取最新版本后重试": "ui_0f928208",
  "负责人": "ui_9c71d6b7",
  "负责人姓名": "ui_350342b3",
  "账户名称": "ui_5a2b7c8f",
  "货架": "ui_aceacc50",
  "费率": "ui_5db02d49",
  "费率币种": "ui_5724a38f",
  "费用合计": "ui_5b23016f",
  "费用明细": "ui_3666f678",
  "费用来源": "ui_7adb2889",
  "费用测算": "ui_d99f496e",
  "费用项目": "ui_8912b8fb",
  "跟进人": "ui_5e5f414f",
  "跨境 ERP": "title",
  "载入": "ui_ef6014b7",
  "运费": "ui_bf19e302",
  "运费收入": "ui_2c87793b",
  "运输方式": "ui_66457708",
  "运输方式和目的国不能为空": "ui_a27dfb2b",
  "运输类型": "ui_733d9282",
  "近七天": "ui_4393978c",
  "近三十天": "ui_874bfab9",
  "返回 FBA 库存": "ui_4f864d63",
  "返回产品列表": "ui_792ba0ec",
  "返回仓位列表": "ui_0df6b57c",
  "返回仓库列表": "ui_fca03862",
  "返回供应商列表": "ui_ec5d8015",
  "返回出入库工作台": "ui_90892402",
  "返回列表": "ui_606da8e8",
  "返回单据列表": "ui_b1edf97f",
  "返回品牌列表": "ui_40701e6d",
  "返回配对列表": "ui_10b017ba",
  "返回采购单列表": "ui_80dedbb1",
  "返回销售订单": "ui_d2d10414",
  "进入费用测算": "ui_1f7815c6",
  "连接与同步": "ui_96f30cc1",
  "连接可用": "ui_1fc54d83",
  "连接或导入平台商品": "ui_79fac56f",
  "连接或导入美国站订单": "ui_1612f712",
  "连接未就绪": "ui_9ee139e9",
  "连接检查结果": "ui_c33dbd74",
  "连接设置": "ui_43c08728",
  "连接设置已保存": "ui_50c3ae03",
  "选择物流导入文件": "ui_534a831f",
  "选择状态": "ui_ac44aad6",
  "通过": "ui_451858fe",
  "通过官方 ziniao-cli → ZClaw → 已授权美国站店铺页面读取数据。凭据由官方 CLI 管理，不写入插件或浏览器。": "ui_a4d62ab7",
  "邮箱": "ui_9f299a40",
  "邮编": "ui_4622c225",
  "配对": "ui_64c89533",
  "配对档案": "ui_c1a1e5a8",
  "配对状态": "ui_a02f35fa",
  "配对详情": "ui_cc07a43e",
  "配对负责人": "ui_98d6fe4d",
  "配送模式": "ui_f260c793",
  "配送费用": "ui_116bb22a",
  "采购": "ui_9a78ef51",
  "采购产品": "ui_e111d439",
  "采购产品明细": "ui_0c3e78a9",
  "采购仓库": "ui_f6ab066f",
  "采购单": "ui_300ffa4c",
  "采购单 →": "ui_e28d4722",
  "采购单.csv": "ui_c8e92196",
  "采购单列表": "ui_e8335d8b",
  "采购单号": "ui_63a83161",
  "采购单总数": "ui_d527de3f",
  "采购单详情": "ui_ee3d1941",
  "采购员": "ui_350e6f2b",
  "采购备注": "ui_3ba4d83e",
  "采购币种": "ui_6ff97b07",
  "采购待办": "ui_1ef1d286",
  "采购总额": "ui_0efaaa79",
  "采购总额 ": "ui_ed9a2a1b",
  "采购成本": "ui_bb0e15ed",
  "采购明细": "ui_b7a21011",
  "采购状态": "ui_5c1df82c",
  "采购记录": "ui_1dd6e392",
  "采购量": "ui_c9af52ba",
  "采购金额": "ui_62a38ea7",
  "重置": "ui_f7b4a042",
  "重量进位 kg": "ui_c1eb07a1",
  "金额按单件填写；1 USD 对应多少 CNY。费率由你维护，不是官方实时报价。": "ui_f561c975",
  "银行账号": "ui_3d65d9e4",
  "销售按店铺、日期、币种和已配对产品负责人统计；仓库筛选作用于库存、采购待办和物流。数据缺失时显示“暂无数据”。": "ui_4fc43961",
  "销售数量": "ui_88caa692",
  "销售订单": "ui_4fe4a932",
  "销售订单 →": "ui_294ca68c",
  "销售订单.csv": "ui_8f5fb32c",
  "销售订单列表": "ui_71a1b1f5",
  "销售趋势": "ui_321ee245",
  "销售额": "ui_cdf70d1a",
  "销售额 (USD)": "ui_1d7675e1",
  "锁定": "ui_03e0d7a2",
  "锁定库存": "ui_48565aa1",
  "锁定量": "ui_870edd97",
  "错误信息": "ui_ca76613d",
  "长": "ui_f921bcce",
  "页面未找到": "ui_943a13ea",
  "预警 SKU": "ui_04836272",
  "预警仓库": "ui_2d65ac25",
  "预警设置": "ui_6e1aa797",
  "预计到货": "ui_7e0b048f",
  "预计到货日期": "ui_80c0c9d3",
  "预计到达": "ui_f50706e4",
  "首次采集需要完成紫鸟应用授权并登录美国站。采集失败或分页未完成时保留上次成功缓存；本地产品、采购和备注不被同步覆盖。": "ui_388f0418",
  "首页": "ui_db76bc54",
  "首页物流状态": "ui_3fe5a8b7",
  "首页补货提醒": "ui_cc9cd472",
  "高": "ui_5c1f32a7",
  "默认店铺 ID (逗号分隔)": "ui_db4635e0",
  "（停用）": "ui_d2d697d6",
  "打样中": "ui_7b26f37f",
  "普货": "ui_4c18c810",
  "单品包装": "ui_2addc92d",
  "请先生成并检查规格组合": "ui_b1fd6cc6",
  "规格SKU不能重复": "ui_6ff6a85e",
  "打印条码": "ui_53181165",
  "基础信息": "ui_15a81b92",
  "个": "ui_3a116815",
  "件": "ui_7c002555",
  "套": "ui_82839948",
  "箱": "ui_702dff99",
  "库存属性": "ui_351a4e57",
  "开发状态": "ui_5faa30fb",
  "产品标签": "ui_2feb54ed",
  "多个标签用逗号分隔": "ui_42f1a31c",
  "产品条码": "ui_ed9f065b",
  "产品图片": "ui_f0448c17",
  "主图在产品列表展示。支持PNG/JPEG/WebP，每张不超过500KB，最多4张。": "ui_611b294d",
  "删除第": "ui_235c2ece",
  "张图片": "ui_4f6f26f2",
  "设为主图": "ui_57135273",
  "上传产品图片": "ui_4be1eda8",
  "图片需为PNG/JPEG/WebP且每张不超过500KB": "ui_10123535",
  "最多4张图片": "ui_19794731",
  "图片读取失败": "ui_ddc0de2f",
  "采购与供应商": "ui_b21dd88d",
  "采购交期 (天)": "ui_abda3d7f",
  "供应商报价": "ui_05117951",
  "1688采购链接": "ui_be3d306a",
  "包装与物流": "ui_e4bb833a",
  "包装类型": "ui_f16f21a2",
  "套装包装": "ui_9d4c6865",
  "无包装": "ui_45336d36",
  "单箱数量": "ui_dc4ce9d8",
  "外箱尺寸": "ui_07360ec0",
  "外箱重量 (kg)": "ui_1f7496fe",
  "默认头程费用": "ui_84a7e06f",
  "创建日期": "ui_07aa0ebd",
  "产品备注": "ui_94b55f1e",
  "填写属性名与逗号分隔的取值，生成全部组合；保存时一次提交所有SKU。": "ui_97615e69",
  "例如红色,蓝色": "ui_b979c3f7",
  "移除属性": "ui_0aa8530f",
  "添加规格属性": "ui_b8f74fa7",
  "生成规格组合": "ui_2df06be4",
  "规格组合": "ui_9a9307db",
  "属性组合": "ui_9dc36a4f",
  "规格信息": "ui_ede93153",
  "产品状态": "ui_2b200a85",
  "采购交期": "ui_5941edc0",
  "操作未保存，请查看错误并保留当前输入": "ui_9f1c4430",
  "按 SKU": "ui_dd769c77",
  "按 SPU": "ui_6ab9b709",
  "分类筛选": "ui_0763f1d6",
  "全部分类": "ui_a1054434",
  "属性筛选": "ui_ac3d18bc",
  "全部属性": "ui_e767dd96",
  "品牌筛选": "ui_8abf18c1",
  "全部品牌": "ui_570c07a3",
  "产品状态筛选": "ui_8d5aad56",
  "负责人筛选": "ui_cdb6ba4c",
  "全部负责人": "ui_57a44a94",
  "搜索产品名称 / SKU / 条码": "ui_22a94da2",
  "更多筛选": "ui_dbdccc35",
  "创建开始日期": "ui_7ed3bd8d",
  "创建结束日期": "ui_2dfe0a25",
  "开发状态筛选": "ui_2779eb55",
  "供应商筛选": "ui_56408792",
  "产品标签筛选": "ui_10524d5c",
  "包装类型筛选": "ui_a3520746",
  "当前按 ": "ui_ee9f4037",
  " 查看": "ui_ec7a295b",
  "同步图片": "ui_04e50f69",
  "更多操作": "ui_9f07d2ce",
  "添加产品标签": "ui_3630e189",
  "删除产品标签": "ui_92cc9d93",
  "删除图片": "ui_19ef1b61",
  "同步产品规格": "ui_fb89413e",
  "添加1688配对": "ui_623feb59",
  "已选择 ": "ui_3b2ee82d",
  " 个产品": "ui_c90eaab2",
  "当前筛选 ": "ui_68239e7d",
  " 个；表头仅勾选当前筛选结果": "ui_b7188f93",
  "图片": "ui_d24c10d3",
  "型号 / 单位": "ui_094afb41",
  "属性 / 材质": "ui_310a4bde",
  "分类 / 品牌": "ui_7b7a4963",
  "负责人 / 时间": "ui_3ddb0cf3",
  "批量产品操作": "ui_d7037b04",
  "批量编辑产品": "ui_3efd69d1",
  "确认删除产品": "ui_169bfc16",
  "确认删除图片": "ui_623ec3a4",
  "将对已选择的 ": "ui_e7260f31",
  " 个产品操作。": "ui_767d4f46",
  "批量编辑字段": "ui_7a035624",
  "批量编辑值": "ui_95b848c7",
  "批量标签": "ui_ee554c92",
  "保存采购链接，不连接或修改1688平台。": "ui_31360350",
  "确认批量操作": "ui_0c64f478",
  "产品档案.csv": "ui_823bb38b",
  "暂无图片": "ui_b8685257",
  "导入产品档案": "ui_16673aa5",
  "产品导入模板.csv": "ui_8b324e43",
  "CSV / TSV，按本地SKU新增或更新，最多1000条。品牌和供应商填写已存在的ID。全部记录校验成功后一次保存。": "ui_53f7eaa4",
  "选择产品文件": "ui_2f037167",
  "文件不能超过4MB": "ui_82c67758",
  "产品导入内容": "ui_3b641f9e",
  "保存失败，原有数据和导入内容已保留": "ui_d4d8fd93",
  "确认导入产品": "ui_cc6eda86",
  " 条产品待导入": "ui_f2b8427b",
  "产品导入预览": "ui_843ad1f1",
  "产品条码预览": "ui_38eaf01e",
  "产品条码预览 · CODE128": "ui_bb89341b",
  "每个产品标签份数": "ui_40c85eb6",
  "打印窗口被阻止，请下载打印文件后打开": "ui_0569da7c",
  "打开打印窗口": "ui_e89222c5",
  "产品条码打印.html": "ui_5167dc11",
  "下载打印文件": "ui_d408db31",
  "同步产品字段": "ui_76b3b50f",
  "仅从已配对店铺的真实商品缓存补齐空值，已有本地图片、规格和净毛重、尺寸、成本均保留。": "ui_50619b06",
  "图片规格同步店铺": "ui_c3ebcd0f",
  "请选择已配对美国站店铺": "ui_2de5e589",
  "规格包含型号、单位、材质及库存属性。页面或报表未提供字段时不会显示同步成功。": "ui_1bb964c8",
  "商品缓存已刷新，请确认补齐字段": "ui_5954b583",
  "先只读刷新平台商品": "ui_2f7db6b3",
  "没有完成字段补齐，请查看页面错误": "ui_d0be57b7",
  "从缓存补齐字段": "ui_bac5fdc9",
  "外箱尺寸长 (cm)": "ui_008a015f",
  "外箱尺寸宽 (cm)": "ui_2b01755a",
  "外箱尺寸高 (cm)": "ui_d4efd1df",
  "规格属性名 1": "ui_b113d0cd",
  "规格属性名 2": "ui_7e1d46d6",
  "规格属性名 3": "ui_59f78016",
  "规格属性值 1": "ui_fe359dc2",
  "规格属性值 2": "ui_8cecf8c8",
  "规格属性值 3": "ui_651ef5ff",
  "所属店铺": "ui_185c6be7",
  "加急": "ui_1d8c7e68",
  "是": "ui_b5141d3d",
  "否": "ui_0c70665b",
  "提交采购单": "ui_19aa8ecf",
  "下单采购单": "ui_2cc96dca",
  "标记已收货": "ui_7bfb1fe9",
  "作废采购单": "ui_c57046f7",
  "打印采购单": "ui_959e92fa",
  "含税单价": "ui_b1c9b147",
  "操作记录": "ui_b2db0d03",
  "采购操作记录": "ui_0bfa1e3e",
  "提交": "ui_08a85f4a",
  "下单": "ui_b290cc7c",
  "已收货": "ui_49d8eba7",
  "作废": "ui_d1a61d66",
  "原状态": "ui_ca6d0128",
  "新状态": "ui_b4520f65",
  "只允许已下单的待到货采购单登记收货；登记只记录实收量，库存由入库单确认后增加。": "ui_d85f75cf",
  "查看采购单详情": "ui_169707dd",
  "已完成或已作废采购单不能编辑": "ui_58e33250",
  "请添加采购商品": "ui_2027c1b9",
  "保存采购单修改": "ui_21855466",
  "生成采购单": "ui_fd95c214",
  "撤销采购修改": "ui_3872115a",
  "生成后持久保存到待提交列表，再提交、下单和登记收货。产品单价为含税单价，额外税费单独汇总。": "ui_7431ceb4",
  "基本信息": "ui_e8df0587",
  "留空自动生成": "ui_47d95068",
  "请选择供应商": "ui_ade9f5ce",
  "请选择采购仓库": "ui_fe55c863",
  "未关联店铺": "ui_1fb56359",
  "采购商品": "ui_efc8fdb3",
  "供应商报价 · 单价含税": "ui_70aa1f77",
  "选择可采购商品": "ui_3c5eea71",
  "添加采购商品": "ui_05d1a642",
  "采购商品编辑": "ui_8e0f670f",
  "采购数量": "ui_0388491a",
  "商品金额": "ui_d7f761d2",
  "移除采购商品": "ui_91b4bb41",
  "已有到货、付款或关联作业，商品行及供应商、仓库保留原值。": "ui_3e02a381",
  "费用与备注": "ui_5a7b70de",
  "优惠金额": "ui_43d1a14f",
  "额外税费": "ui_49ea6d1d",
  "标记为加急采购": "ui_243b3cd0",
  "金额汇总": "ui_17fcb43c",
  "采购运费": "ui_ba66d8e9",
  "批量提交": "ui_68704317",
  "批量下单": "ui_fdd3cfda",
  "批量已收货": "ui_acb6bb97",
  "批量作废": "ui_d6ed15fd",
  "待到货数量": "ui_7c3fe469",
  "执行中采购未付": "ui_dafe9028",
  "已下单未付，币种分开统计": "ui_e9c85eb5",
  "导入采购单": "ui_37af11fb",
  "到货状态": "ui_956038d8",
  "未到货": "ui_18859edc",
  "部分到货": "ui_d4feda5d",
  "全部到货": "ui_11578e44",
  "未付款": "ui_116bbd76",
  "部分付款": "ui_5aab6eac",
  "国家（地区）": "ui_917010af",
  "采购员筛选": "ui_bf2b489e",
  "重置采购筛选": "ui_106c73f5",
  "采购创建开始日期": "ui_59f703d9",
  "采购创建结束日期": "ui_f4a5eade",
  "采购单号 / SKU / 商品名称": "ui_5cdb1e92",
  "仅加急采购": "ui_8952167c",
  " 笔": "ui_31562b8c",
  "表头仅勾选当前筛选结果": "ui_524ce379",
  "导出采购单": "ui_54570af4",
  "预计到货 ": "ui_869bf38a",
  "另 ": "ui_6cab0cbd",
  " 个SKU": "ui_880186e8",
  "付款": "ui_6f0546de",
  "确认采购操作": "ui_6b4dce44",
  "确认": "ui_36f33ada",
  "本次处理 ": "ui_8f853fb0",
  " 笔采购单。全部校验成功后一次保存。": "ui_a2784c5d",
  "将剩余待到货数量全部登记为已收货，不直接增加仓库库存。实际分批到货请进入详情登记。": "ui_87dca0f0",
  "保留采购单及操作历史。已有到货、付款或关联作业单据时不能作废。": "ui_22c5365d",
  "待处理采购单": "ui_8a4e9de0",
  "当前状态": "ui_82b7cf40",
  "操作没有保存，请核对页面错误；选择和原资料已保留": "ui_4eb350bc",
  "采购单导入模板.csv": "ui_79b0ec40",
  "下载采购模板": "ui_013de708",
  "CSV / TSV，每行一个SKU；相同采购单号合并。供应商和仓库填写本地ID，全部校验后生成待提交采购单，不覆盖已有采购单。": "ui_af50166f",
  "选择采购文件": "ui_7a4a1e94",
  "采购导入内容": "ui_9901dee9",
  "校验采购导入": "ui_5caf6545",
  "采购单未保存，导入内容已保留": "ui_abfa6462",
  "确认导入采购单": "ui_cf33c74e",
  "采购导入预览": "ui_394e62c3",
  "采购单打印预览": "ui_84bec901",
  "将打印 ": "ui_d9bc4fa3",
  " 笔已保存的采购单及真实商品明细。": "ui_3c9ffd51",
  "打印窗口被阻止，请下载采购打印文件": "ui_f3dcc289",
  "打开采购打印窗口": "ui_e0535aa1",
  "采购单打印.html": "ui_d88ac8a9",
  "下载采购打印文件": "ui_90e21e90",
  "Amazon FBA · 美国站只读缓存。平台在库与实体海外仓独立统计，在途不计入在库，待发货属于预留。": "ui_f4ee748e",
  "FBA站点": "ui_9142bc15",
  "搜索 SKU 或 ASIN": "ui_9b6903c5",
  "SKU / ASIN / 商品名称": "ui_b1402d73",
  "FBA库存状态": "ui_867a25f9",
  "正常": "ui_296de0e3",
  "缺货": "ui_b52e4528",
  "低库存": "ui_680ed9bf",
  "FBA在库总量": "ui_e905196b",
  "可售": "ui_7a4ed324",
  "预留": "ui_2f95feba",
  "待发货（含在预留）": "ui_30610420",
  "在途 / 补货中": "ui_7b19200d",
  "隐藏零在库": "ui_e6d9de3b",
  "成本": "ui_639de58e",
  "店铺 / 站点": "ui_857ca2a7",
  "库存状态": "ui_254c0d76",
  "在库优先按可售 + 预留 + 不可售计算；缺项时只显示来源提供的报告总量，缺失数量或成本不补零。成本按每行维护币种展示，不混币种合计。": "ui_908d92ca",
  "查看海外仓 SKU 库存": "ui_6810caec",
  "FBA仓储中心": "ui_71246ef0",
  "成本信息": "ui_151e774d",
  "FBA 库存成本": "ui_db80f6df",
  "预留（含待发货）": "ui_6c130d37",
  "在途（在库外）": "ui_177ca092",
  "单位成本": "ui_489ac430",
  "成本金额": "ui_99f0b65b",
  "FBA在库分布": "ui_fab1bdd6",
  "在途与库存预警": "ui_e7bed865",
  "预警阈值": "ui_e27600b1",
  "补货缺口": "ui_468c2a02",
  "查看海外仓备货": "ui_24415e5f",
  "FBA本地资料": "ui_75bf794c",
  "本地单位成本": "ui_1db45a9f",
  "FBA成本币种": "ui_ddcf2811",
  "FBA安全库存": "ui_1526387f",
  "FBA本地备注": "ui_9cc71343",
  "店铺 / FNSKU": "ui_206e46fc",
  "次品量": "ui_64e3b343",
  "待检量": "ui_88bb2227",
  "预警": "ui_75d5781e",
  "库存店铺": "ui_2663fc13",
  "库存分类": "ui_c69c050a",
  "库存负责人": "ui_6f0aa7c7",
  "库存国家": "ui_df12d18a",
  "仓库类型": "ui_2695cb0f",
  "本地仓": "ui_9b9fefa6",
  "库存开始日期": "ui_3955a15e",
  "库存结束日期": "ui_3efdca6e",
  "库存搜索字段": "ui_8afda5e3",
  "综合搜索": "ui_0b0d512f",
  "搜索库存": "ui_1bb4451d",
  "名称 / SKU / 批次": "ui_bcd3b457",
  "库存预警状态": "ui_3e7e5d11",
  "未启用": "ui_f95ea7f4",
  "库存SKU数": "ui_d7870c11",
  "仓库库存分布": "ui_2a34a498",
  "总量 ": "ui_2ce2ed31",
  " · 可用 ": "ui_6df26516",
  "需要关注": "ui_f121ab74",
  "低库存对象 ": "ui_afb2a3d0",
  " 个": "ui_7aaf96ad",
  "查看在途明细": "ui_34375d48",
  "查看完整库存": "ui_17056ee0",
  "库存报表.csv": "ui_a8efabbf",
  "导出报表": "ui_7f1571c7",
  "导入库存": "ui_54a83937",
  "生成报表": "ui_17884244",
  "设置安全库存": "ui_00ba8439",
  "库存质检调整": "ui_74da6002",
  "仓库库存": "ui_5de4d00a",
  "SKU库存": "ui_f73df8c2",
  "同仓相同SKU合并显示": "ui_eef033eb",
  "隐藏零库存": "ui_7af9c378",
  "库存报表": "ui_f1ebe2c3",
  "返回库存明细": "ui_f033d0ed",
  "未找到此范围的库存对象": "ui_246888cb",
  "批次明细": "ui_d60bb115",
  "SKU批次明细": "ui_b950d26c",
  "仓库与店铺库存": "ui_e4f6a0c6",
  "导出流水": "ui_ee064c80",
  "流水仓库": "ui_b7404b0f",
  "流水业务类型": "ui_07ab1ce7",
  "流水开始日期": "ui_1860a3dd",
  "流水结束日期": "ui_9471a3cf",
  "搜索库存流水": "ui_32983b08",
  "预警店铺": "ui_dc42dd16",
  "未指定店铺 / 通用规则": "ui_dd8b0219",
  "启用库存预警": "ui_11a3f458",
  "检查周期（天）": "ui_118e9623",
  "站内提醒负责人": "ui_a5827533",
  "预警备注": "ui_44e26638",
  "当前库存与预警预览": "ui_f7e6a5f1",
  "当前可用库存": "ui_83d742a8",
  "当前缺口": "ui_8867125b",
  "提醒负责人": "ui_ae107032",
  "提醒在插件库存列表中展示，不发送外部通知。检查周期作为本地规则保存。": "ui_1d283c0d",
  "检查周期": "ui_6e7065be",
  "导出明细": "ui_0640e3ce",
  "待入库数量": "ui_b829be72",
  "待入库": "ui_6b4f6acf",
  "已入库": "ui_2bfa8a13",
  "运输中": "ui_061df230",
  "在途目的仓库": "ui_bbf52c66",
  "搜索在途明细": "ui_f1cf31ce",
  "在途单号": "ui_1b28ec53",
  "来源仓库": "ui_f43284b8",
  "未指定": "ui_7409a608",
  "在途店铺": "ui_659ba606",
  "未关联": "ui_6b75a353",
  "承运商": "ui_19a5ef59",
  "发运时间": "ui_54904bf8",
  "在途负责人": "ui_e8c78d21",
  "在途与在库分开；标记已入库不自动增加库存，本地通过入库单、海外通过实际快照维护，避免重复计数。": "ui_016b8fa3",
  "快照调整": "ui_f28ef412",
  "质检调整": "ui_f37a24b9",
  "快照记录": "ui_3903c7d1",
  "维护实际库存快照并生成差异流水，独立于FBA，不提供仓位或出入库单。": "ui_e9b34411",
  "快照店铺ID": "ui_2dbf33e8",
  "快照调整原因": "ui_b7880dfa",
  "未分批": "ui_140bd49d",
  "已盘点": "ui_f4c51c93",
  "已撤销": "ui_fef96e34",
  "已驳回": "ui_4dbcdec8",
  "作业数量趋势": "ui_c335828b",
  "作业待办": "ui_25a0e021",
  " 笔待处理": "ui_436e0440",
  "账面数量": "ui_4742adaf",
  "差异数量": "ui_0d111522",
  "通知收货量": "ui_cb43962e",
  "收货量": "ui_e66545e7",
  "已检量": "ui_67bad32b",
  "可用出库量": "ui_b02a8253",
  "次品出库量": "ui_3e022a73",
  "待发货量": "ui_609a5d07",
  "入库量": "ui_d51b17f6",
  "良品量": "ui_a294f37d",
  "作业没有保存，请核对页面错误；原数据保持。": "ui_99f074f3",
  "作业单号": "ui_31def053",
  "作业店铺ID": "ui_b18685ef",
  "作业批次": "ui_2174fb01",
  "当前账面数量 ": "ui_c61620cf",
  "，开始盘点时保存范围快照。": "ui_80ed2cf4",
  "次品数量": "ui_411b7cd0",
  "待检数量": "ui_9b7ae052",
  "作业加急": "ui_58381120",
  "保存单据修改": "ui_b38d5e95",
  "打印单据": "ui_8ea43f18",
  "创建人": "ui_bdc673c2",
  "开始盘点": "ui_c6f39873",
  "提交审批": "ui_5e8577c4",
  "编辑商品明细": "ui_43cab215",
  "驳回收货单": "ui_a21edf9d",
  "撤销 / 作废单据": "ui_fd8396cb",
  "查看仓位": "ui_b718141c",
  "收货不增加在库；入库 / 出库 / 盘点在确认时原子更新库存和流水，重复确认不重复记账。": "ui_3efd1b39",
  "导出单据": "ui_bc50110d",
  "单据仓库筛选": "ui_b683290e",
  "单据类型筛选": "ui_9e29cc8b",
  "单据开始日期": "ui_e6087de9",
  "单据结束日期": "ui_eb085709",
  "批量操作": "ui_10c94164",
  "盘点单号": "ui_1bd1a3f1",
  "单号 / 类型": "ui_d5cda39a",
  "仓库 / 店铺": "ui_e8d551c9",
  "盘点人": "ui_3f7cfe38",
  "打印": "ui_d7bfe7b5",
  "确认作业操作": "ui_d28011fd",
  "批量操作 · ": "ui_ff5b8047",
  " 笔单据，全部校验后一次保存。": "ui_9d8d69db",
  "作业操作": "ui_a52c091c",
  "提交单据": "ui_3497bfaa",
  "确认盘点差异": "ui_e5d036ec",
  "审批通过并确认收货": "ui_e05e5529",
  "确认作业": "ui_abf1db26",
  "驳回": "ui_089e6ed3",
  "撤销 / 作废": "ui_5f9c20c5",
  "Amazon · 美国站 · 平台只读缓存，本地资料独立保存": "ui_1dc41ec5",
  "已发货 / 已完成": "ui_dddf9d1b",
  "售后跟进": "ui_8c20e7fe",
  "售后中": "ui_0ba9fc75",
  "自发货 / 平台发货": "ui_3a7be95f",
  "同步订单": "ui_f8df3493",
  "导出订单": "ui_28dbc9f3",
  "平台": "ui_91088770",
  "自发货 / FBM": "ui_db25412e",
  "平台发货 / FBA": "ui_00903810",
  "订单类型": "ui_6def4cca",
  "普通订单": "ui_9fcb6872",
  "换货订单": "ui_a980c975",
  "补发订单": "ui_3ed62b74",
  "订单搜索字段": "ui_8ba29356",
  "订单单号": "ui_96885479",
  "收件人": "ui_c237b665",
  "搜索销售订单": "ui_bccaa817",
  "订单标记筛选": "ui_7681f84f",
  "无标记": "ui_9c04d57f",
  "重点关注": "ui_becfbebc",
  "优先发货": "ui_f27afa5e",
  "标记": "ui_26963572",
  "添加备注": "ui_7378abf1",
  "商品信息 / 品名 / SKU": "ui_a6e6aeb9",
  "订单金额 / 利润": "ui_a1243cc8",
  "预计利润 ": "ui_f079fef5",
  "发货 ": "ui_c23c00ba",
  "收件信息": "ui_9eaf7ca6",
  "买家留言 / 备注": "ui_eb61d3ff",
  "筛选订单金额 ": "ui_c88ee451",
  "暂无数据（部分金额缺失）": "ui_1613e91d",
  "订单操作记录": "ui_965b16da",
  "记录": "ui_9fad24e2",
  "发货": "ui_798568c9",
  "完成": "ui_c0b3fbff",
  "订单概览": "ui_7774b506",
  "商品明细": "ui_96c3b122",
  "站点 / 币种": "ui_b08e0169",
  "最晚发货时间": "ui_c1b59a45",
  "最近同步": "ui_d7a5f76d",
  "代收税额": "ui_c9a31170",
  "退款": "ui_f1c91e1d",
  "预计利润": "ui_a40050cb",
  "预计利润率": "ui_59d1e357",
  "查看完整收货与物流": "ui_205b7d01",
  "管理备注与标记": "ui_564cd2a3",
  "费用使用订单币种。费用、代收税额或退款不完整时利润保持暂无数据；本地核对值不改变平台金额。": "ui_2d1b6409",
  "订单费用明细": "ui_bd8ff7c2",
  "本地核对代收税额": "ui_b97e701f",
  "本地核对退款": "ui_b1cb24fc",
  "金额与预计利润": "ui_db428523",
  "净收入（不含税）": "ui_3e8ff34d",
  "恢复已保存费用": "ui_71958b27",
  "平台物流": "ui_d88c6ccc",
  "发货信息": "ui_0cadc29e",
  "发货仓库": "ui_e2777c78",
  "保存物流信息": "ui_b2cd6007",
  "平台发货、未付款和已取消订单仅查看；本地回填不通知平台，也不扣减库存。": "ui_002f5698",
  "配送状态": "ui_133fb6dd",
  "内部备注": "ui_1f1ba55e",
  "收起译文": "ui_50ddb892",
  "查看译文 / 填写译文": "ui_a5bfc8b6",
  "此处保存人工核对译文，不自动生成翻译。": "ui_07160e36",
  "本地核对译文": "ui_845e4779",
  " 条已保存记录": "ui_a560dbbc",
  "打印窗口被阻止，请下载打印文件": "ui_b5718489",
  "打印记录": "ui_dff8b1cd",
  "导入需要1至1000条库存": "ui_0f3a59a8",
  "请使用库存导入模板": "ui_d8a3b72c",
  "字段数量不一致": "ui_e3538c45",
  "仓库不属于当前范围": "ui_eeb5cf5f",
  "本地SKU不存在": "ui_38cb32c3",
  "库存数量不能为空": "ui_0c75e49c",
  "库存数量需为非负数": "ui_ec526ad0",
  "当前": "ui_cb62ebd6",
  "海外实体仓快照会生成差异流水": "ui_1595f38d",
  "本地库存仅支持无流水的期初导入，后续请用入库或盘点": "ui_33edb09f",
  "。全部校验后一次保存。": "ui_0e3fb4a2",
  "库存导入模板.csv": "ui_0de85333",
  "下载库存模板": "ui_2dd533bc",
  "选择库存文件": "ui_4fb65dfa",
  "库存导入内容": "ui_56696d23",
  "校验库存导入": "ui_0bb56048",
  "库存未保存，请核对页面错误": "ui_b4577f06",
  "确认导入库存": "ui_09853504",
  "库存导入预览": "ui_249617ce",
  "库存总量保持，调整次品及待检量并记录流水。": "ui_c99ed4cb",
  "质检没有保存，请核对页面错误": "ui_628438c3",
  "质检库存记录": "ui_fd59ab01",
  "无仓位": "ui_76896422",
  "质检后次品量": "ui_cbfa609c",
  "质检后待检量": "ui_b31ff5c7",
  "质检调整原因": "ui_11a430a8",
  "保存质检调整": "ui_4f0353ab",
  "仓库名称 / 编码": "ui_7d624abe",
  "所在地区": "ui_faa9184e",
  "仓位数": "ui_24fdf863",
  "SKU数": "ui_9ec2a8ae",
  "可用数量": "ui_c9d062cc",
  "锁定数量": "ui_53788fa7",
  "仓容占用": "ui_d130e58d",
  "未设置容量": "ui_d735141a",
  "流水": "ui_0fb688b7",
  "仓库库存流水": "ui_95d6dc1b",
  "仓库流水.csv": "ui_4cd9b687",
  "返回仓库明细": "ui_7ee726db",
  "SKU / 单号 / 批次": "ui_efed8fd8",
  "编辑仓库": "ui_37f4f55c",
  "管理仓位": "ui_b7489c5f",
  "仓位分布": "ui_2a701b69",
  "仓库仓位分布": "ui_e53ee671",
  "剩余容量": "ui_62791617",
  "仓库报表": "ui_fe5d8477",
  "仓库筛选": "ui_14cf62d1",
  "仓库状态筛选": "ui_0388c38f",
  "多SKU混放": "ui_b63e8811",
  "不同批次混放": "ui_b297b057",
  "仓位编码 / 名称": "ui_eb60dec9",
  "位置 / 类型": "ui_cd9784b6",
  "编辑仓位": "ui_7bb29ea9",
  "打印仓位标签": "ui_44cb4752",
  "状态原因": "ui_2549596d",
  "不允许": "ui_4a044484",
  "允许": "ui_ce7ef28b",
  "允许存放范围": "ui_334cd24f",
  "可拣数量": "ui_4ed2293b",
  "管理状态筛选": "ui_d79f6219",
  "未填写库区": "ui_462954e7",
  "未填写货架": "ui_43df344d",
  "关闭错误提示": "ui_ee618f2d",
  "头程运费测算": "ui_ddb96887",
  "按箱规计算整票运费，派送方式及费用来自物流渠道。固定费用整票收取一次，每箱分别比较毛重与材积重并按渠道规则进位。": "ui_4fb16c17",
  "请选择已维护费用的渠道": "ui_02eee34b",
  "派送方式": "ui_f2251381",
  "请先选择物流渠道": "ui_9989c605",
  "结算货币": "ui_d4f835c5",
  "渠道货币": "ui_828ef940",
  "单品总数量": "ui_702171c4",
  "总箱数": "ui_26b6f731",
  "总方数 m³": "ui_9244c7fe",
  "渠道费用：": "ui_935a9c37",
  "未填写": "ui_7f051905",
  "；整票固定费用 ": "ui_053f98c9",
  "。材积系数 ": "ui_adb174b0",
  "箱规 ": "ui_e4949e50",
  "移除箱规 ": "ui_15e22c81",
  "箱数": "ui_e9722902",
  "每箱单品数量": "ui_b3bb0010",
  "每箱包装毛重": "ui_68935af2",
  "磅 lb": "ui_c55b878a",
  "厘米 cm": "ui_36ca594a",
  "英寸 in": "ui_0837b199",
  "增加箱规": "ui_fa60a7bf",
  "头程运费已计算": "ui_f798f6f9",
  "计算头程运费": "ui_7de28f4b",
  "头程测算结果": "ui_793b5bc4",
  "整票运费": "ui_317f5549",
  "单品分摊运费": "ui_81f9bff1",
  "平均每箱运费": "ui_88faa325",
  "计费重量 kg": "ui_e297347d",
  "总件数": "ui_06fd2835",
  "总包装毛重 kg": "ui_1d3390e3",
  "总材积重 kg": "ui_d9b040bd",
  "渠道原币运费": "ui_844fa14f",
  "结算汇率": "ui_2eac230a",
  "头程运费箱规明细": "ui_15f0a1b0",
  "箱规": "ui_51fbf4db",
  "件数": "ui_bcd81d71",
  "毛重 kg": "ui_eecbdadc",
  "材积重 kg": "ui_c1df6a8c",
  "计费重 kg": "ui_4c203c04",
  "方数 m³": "ui_95dfa831",
  "原币与结算币金额分别显示，换汇使用未舍入金额后按分舍入。单品分摊为显示值，汇总以整票运费为准。": "ui_8d0964c8",
  "方案类型": "ui_0e5809e9",
  "头程运费": "ui_50c272e4",
  "历史费用方案": "ui_c89a5ef3",
  "金额": "ui_ffc62430",
  "历史方案": "ui_60343e92",
  "历史方案保留原计算口径；新建方案使用头程运费计算。": "ui_5e081640",
  "删除测算方案": "ui_8be616e2",
  "确认删除测算方案": "ui_3172ff9a",
  "日期按入库日期筛选现有库存，不代表历史时点库存；缺少入库日期 ": "ui_3a95f927",
  " 条，选择日期后不计入。合并记录按实际匹配批次汇总。": "ui_74d253ee",
  "返回全部日期记录": "ui_602bf43e",
  "查看无入库日期记录": "ui_90ef863e",
  "派送方式和目的国不能为空": "ui_f991f78d",
  "每 m³ 费率": "ui_a340448a",
  "进入头程运费测算": "ui_e6624a28",
  "计费方式": "ui_50e69a96",
  "按重量 kg": "ui_b0dad7ae",
  "按方数 m³": "ui_852de1ef",
  "导入供应商": "ui_99851429",
  "新增": "ui_0006d696",
  "列表.csv": "ui_3e3f6bc0",
  "不可用": "ui_460b3574",
  "返回有效资料": "ui_275c88bb",
  "已归档资料": "ui_07d8163c",
  "供应商代码 / 名称 / 联系人": "ui_7abafb81",
  "品牌名称 / 所有者": "ui_83d7d896",
  "供应商规模": "ui_e562f16b",
  "供应商级别": "ui_d2730fac",
  " 家": "ui_df4c4789",
  "恢复": "ui_e0534b8a",
  "停用或归档保留历史关联；有关联的资料删除后归档，可恢复。": "ui_599d015e",
  "不可用品牌禁止新关联，已有产品仍保留原品牌。": "ui_3665d8ee",
  "对已选择的 ": "ui_1be12111",
  " 家执行": "ui_a2071343",
  "删除（有关联时归档）": "ui_2745043d",
  "。全部校验后保存。": "ui_2316a99b",
  "CSV / TSV，按 ID 或代码更新，最多1000条，全部校验后保存。": "ui_7cc2d124",
  "供应商导入模板.csv": "ui_5bc90b9a",
  "下载供应商模板": "ui_f0d3ef14",
  "供应商导入文件": "ui_b19493bf",
  "供应商导入内容": "ui_8ff56cb3",
  "确认导入供应商": "ui_cb3ddb8a",
  "取消新增": "ui_4af22498",
  "品名": "ui_7d432cf3",
  "外箱重量": "ui_b8c43947",
  "编辑产品": "ui_2996ebaa",
  "产品概览": "ui_b5c1ae6b",
  "未设置品牌": "ui_fc2b8884",
  "未分类": "ui_54b89f90",
  " · 产品负责人：": "ui_a745633b",
  "资料完整度": "ui_5b2160bb",
  "平台配对": "ui_09ca33ef",
  "产品基本资料": "ui_a076c575",
  "图片与产品条码": "ui_513d26fc",
  "暂无有效条码": "ui_220084f3",
  "产品图片 ": "ui_91546202",
  " 张": "ui_e9e0fdc2",
  "关键采购与包装信息": "ui_17c84b1f",
  "产品操作记录": "ui_319dfac3",
  "返回产品详情": "ui_cee24ecb",
  "图片上传中…": "ui_700c885f",
  "主图在产品列表展示。支持JPG、PNG、GIF，每张不超过5MB，最多100张，长宽各不超过10000像素。": "ui_3222cbbc",
  "最多100张图片": "ui_b78bab59",
  "图片上传服务尚未加载": "ui_8f71702f",
  "每张图片不能超过5MB": "ui_ae43d3b9",
  "图片损坏，无法解码": "ui_67e403a2",
  "返回有效产品": "ui_1e9e3797",
  "已归档产品": "ui_177795a0",
  "恢复产品": "ui_30faedf5",
  "确认归档删除产品": "ui_cda5b6e9",
  "产品将归档隐藏，历史记录保留，可在已归档中恢复。": "ui_220c22d1",
  "日本": "ui_cf2abf0c",
  "北京": "ui_68c77e15",
  "中欧": "ui_4a8f605b",
  "英国": "ui_d055c399",
  "美东": "ui_fddc9a19",
  "太平洋": "ui_a8f7601a",
  "时钟设置": "ui_89d579b5",
  "最多选择5个地区，自动采用当地夏令时。": "ui_c2cecbff",
  "保存时钟": "ui_5e5630c2"
});
var localeDictionaries = Object.freeze({ zh: Object.freeze({
  "connectSalesHint": "连接店铺或导入订单后查看趋势",
  "noSalesData": "暂无销售数据",
  "noInventoryData": "暂无库存数据",
  "noOrderData": "暂无订单数据",
  "workspaceDescription": "商品、采购、库存与履约",
  "overview": "经营总览",
  "developmentData": "开发测试数据 · 重启后恢复固定样例，不连接外部接口",
  "ui_discard_stale": "放弃当前草稿并读取最新记录",
  "ui_89f95619": " · 锁定 ",
  "ui_71888b58": " 个候选店铺。站点未知时需在采集页面验证；明确非美国站的店铺不进入同步选择。",
  "ui_7151673a": " 条",
  "ui_f0f1d4d8": " 条 · 20 条/页",
  "ui_6b64a80f": " 条记录通过校验",
  "ui_58083e72": " 项",
  "ui_814ac6e4": "Amazon · 美国站 · 平台只读缓存",
  "ui_ca287a11": "CLI 配置名称",
  "ui_f221b7f3": "CSV / TSV 内容",
  "ui_9f4529c1": "ERP 主导航",
  "ui_fbe08882": "ERP数据.csv",
  "ui_fefb4f68": "FBA 商品详情",
  "ui_54c011a3": "FBA 库存",
  "ui_52df6543": "FBA 库存明细",
  "ui_c84f07ea": "FBA 总库存",
  "ui_cf85834b": "FBA 本地备注",
  "ui_4f08a811": "FBA库存.csv",
  "ui_0be82160": "Node 可执行路径",
  "ui_3b64a01c": "SKU 库存详情",
  "ui_fc8e81b9": "ziniao-cli 路径",
  "ui_9259095f": "。利润不代表实际账单结算结果。",
  "ui_05615f1f": "一",
  "ui_fe4ec95f": "一级页面",
  "ui_0c616a24": "三",
  "ui_ef8fa5b2": "三级页面",
  "ui_5249fed6": "上一页",
  "ui_ff7f2051": "下一页",
  "ui_e49dc52a": "下载导入模板",
  "ui_71724cdf": "不关联采购",
  "ui_70f4ef61": "不可售",
  "ui_56222d0d": "不指定仓位",
  "ui_3456593f": "不支持的物流导入类型",
  "ui_52155f2f": "业务日历",
  "ui_b5f8bcfb": "业务管理",
  "ui_80a89cd2": "业务类型",
  "ui_39c63812": "买家留言",
  "ui_89609beb": "二",
  "ui_261984b3": "二级页面",
  "ui_9160a883": "五",
  "ui_9222951a": "产品列表",
  "ui_d44a25e4": "产品列表.csv",
  "ui_03c7f938": "产品名称",
  "ui_a5630fde": "产品总数",
  "ui_39d69320": "产品数量",
  "ui_7b193cae": "产品档案",
  "ui_8d13b99e": "产品管理",
  "ui_6b9cca83": "产品类型",
  "ui_d9749f14": "产品详情",
  "ui_15af4ef3": "产品配对",
  "ui_6c5afbe8": "今日",
  "ui_e827c43d": "仓位",
  "ui_925f88dc": "仓位作业记录",
  "ui_d6f73dc2": "仓位列表",
  "ui_22923d20": "仓位名称",
  "ui_e8c1c436": "仓位库存",
  "ui_cf27c7d6": "仓位管理",
  "ui_81ec763b": "仓位类型",
  "ui_ff2c6910": "仓位编码",
  "ui_5915554c": "仓位详情",
  "ui_b4ac7b85": "仓储费",
  "ui_2a415c23": "仓库",
  "ui_0298445c": "仓库列表",
  "ui_7030dee6": "仓库列表.csv",
  "ui_667ecd6e": "仓库名称",
  "ui_2249da0d": "仓库库存详情",
  "ui_ec666492": "仓库数量",
  "ui_c75a78c3": "仓库明细",
  "ui_8129b676": "仓库流水",
  "ui_dee6bb8a": "仓库状态",
  "ui_f6b09ae0": "仓库管理",
  "ui_213e4af4": "仓库管理入口",
  "ui_825e292a": "仓库编码",
  "ui_4f00625d": "仓库负责人",
  "ui_8869e219": "付款时间",
  "ui_9bbdca22": "付款状态",
  "ui_ec4771ac": "付款记录",
  "ui_00b9f219": "付款金额",
  "ui_fc4d6029": "代码",
  "ui_d006ef89": "代码已存在",
  "ui_fd2f2465": "位置层级",
  "ui_54a88804": "低库存提醒",
  "ui_a298d59e": "作业 SKU",
  "ui_5fe9a537": "作业仓位",
  "ui_a604d669": "作业仓库",
  "ui_42c4fc62": "作业数量",
  "ui_1ec1bc64": "作业记录",
  "ui_3bb7b8ce": "使用模板的英文列名。按 ID 或代码更新已有资料；全部记录通过校验后一次保存，最多 1000 条。渠道 carrierId 填写已存在物流商的 ID（可在物流商导出中查看）。",
  "ui_a9c0e270": "例如颜色、容量、规格组合",
  "ui_f9749f04": "供应商",
  "ui_fb24bb12": "供应商仓库",
  "ui_e935a42c": "供应商代码",
  "ui_fe0b9f13": "供应商列表",
  "ui_8281ca61": "供应商列表.csv",
  "ui_962c6ac1": "供应商名称",
  "ui_9af48167": "供应商总数",
  "ui_52d2b395": "供应商状态",
  "ui_46ae243b": "供应商管理",
  "ui_9520b1b9": "供应商详情",
  "ui_7c279aa3": "供应商采购记录",
  "ui_ad5b82b0": "保存",
  "ui_56586d26": "保存 FBA 本地资料",
  "ui_9b95e293": "保存中…",
  "ui_9ad3941c": "保存产品",
  "ui_e020b8fc": "保存仓位",
  "ui_9608a77e": "保存仓库",
  "ui_9e279cc9": "保存付款记录",
  "ui_5432077b": "保存供应商",
  "ui_1e39467d": "保存品牌",
  "ui_7ea6e6bb": "保存在途记录",
  "ui_72890edc": "保存备注与标记",
  "ui_4dbaccdd": "保存库存快照",
  "ui_379896dc": "保存待提交单据",
  "ui_82b73a1c": "保存本地订单费用",
  "ui_c586e80b": "保存测算方案",
  "ui_416bb95f": "保存资料",
  "ui_0cf0fcd5": "保存连接设置",
  "ui_ae666f1a": "保存配对",
  "ui_9d6aa587": "保存采购单",
  "ui_9ca6bb9a": "保存预警设置",
  "ui_18411489": "停用",
  "ui_e0a01331": "停用产品",
  "ui_dfbddf60": "停用供应商",
  "ui_9e53792d": "停用或锁定原因",
  "ui_7e010089": "允许的 SKU、批次混放及商品范围",
  "ui_9ac90809": "入库",
  "ui_ced96aac": "入库中",
  "ui_06fad1d4": "入库单",
  "ui_08774909": "入库单详情",
  "ui_5df277db": "入库时间",
  "ui_05eb990b": "全局搜索",
  "ui_5e6558ad": "全部",
  "ui_b7b3092b": "全部币种",
  "ui_4292c180": "全部状态",
  "ui_e8562c78": "六",
  "ui_1fc5f034": "共 ",
  "ui_fe62306b": "关联业务",
  "ui_c54bc9a1": "关联中的物流商或渠道需要先解除关联，才能删除。",
  "ui_c87013fa": "关联产品",
  "ui_2e8c75a1": "关联单据",
  "ui_66fb4454": "关联平台商品",
  "ui_5f7d0059": "关联物流渠道",
  "ui_64a8f7b9": "关联采购单",
  "ui_39b523bd": "关闭",
  "ui_d0596657": "关闭提示",
  "ui_bf8d5cdc": "其他费用",
  "ui_4572cfec": "净利润",
  "ui_47df8c5c": "净利率 / ROI",
  "ui_3c878410": "出入库工作台",
  "ui_e6350f17": "出入库工作台三级菜单",
  "ui_3225c61a": "出库",
  "ui_402a0b5d": "出库单",
  "ui_9970b42c": "出库单详情",
  "ui_caf6d5a6": "分类",
  "ui_e4560cda": "列表",
  "ui_a7a2224e": "创建仓库",
  "ui_1916f14e": "创建关联入库单",
  "ui_512fc902": "创建时间",
  "ui_e561572a": "创建第一个产品",
  "ui_5a787780": "创建第一个仓库",
  "ui_0b5eb3b1": "创建第一个供应商",
  "ui_33ca3f65": "创建第一个入库单",
  "ui_27e3ce2c": "创建第一个出库单",
  "ui_8b854a3f": "创建第一个品牌",
  "ui_b0da820c": "创建第一个收货单",
  "ui_dda7da70": "创建第一个盘点单",
  "ui_729e03a9": "创建第一个采购单",
  "ui_ec647f97": "创建采购单",
  "ui_ea8d5381": "删除",
  "ui_62205c4b": "到货登记",
  "ui_34d5abfe": "到货登记只记录实收数量。库存由本地仓库入库单确认后增加。",
  "ui_917567d7": "到货记录",
  "ui_3aa57c75": "到货量",
  "ui_c6d4f318": "刷新数据",
  "ui_f88b97df": "勾选筛选结果",
  "ui_8d7bf85c": "包装宽度 cm",
  "ui_1ad22505": "包装尺寸",
  "ui_c06e561f": "包装尺寸宽 (cm)",
  "ui_c2dae24d": "包装尺寸长 (cm)",
  "ui_c01e5afe": "包装尺寸高 (cm)",
  "ui_39e9adb3": "包装毛重 kg",
  "ui_73b63aa6": "包装长度 cm",
  "ui_76bc13ff": "包装高度 cm",
  "ui_187da88c": "单件金额",
  "ui_43b5b5c5": "单价",
  "ui_f9b86747": "单位",
  "ui_db7307bc": "单品净重",
  "ui_3978cd95": "单品净重 (kg)",
  "ui_e57798d9": "单品尺寸",
  "ui_684d9d43": "单品尺寸宽 (cm)",
  "ui_25131f31": "单品尺寸长 (cm)",
  "ui_b768440a": "单品尺寸高 (cm)",
  "ui_63bf757f": "单品毛重",
  "ui_0dbc6f38": "单品毛重 (kg)",
  "ui_abb7a8f7": "单据号",
  "ui_429c2cfd": "单据备注",
  "ui_8d400e24": "单据库存流水",
  "ui_ae5411c8": "单据类型",
  "ui_78df6783": "单据详情",
  "ui_5a0e0ca8": "占用状态",
  "ui_f2e89ab2": "原生插件 · 本地持久化",
  "ui_7cde3f33": "发货时间",
  "ui_5eafcb1f": "发货类型",
  "ui_949856b3": "取消",
  "ui_f0be9bec": "变更前",
  "ui_b3b4c9e5": "变更后",
  "ui_145d303c": "变更数量",
  "ui_32062d2d": "只读同步",
  "ui_96a2ea8d": "可售量",
  "ui_1bae2586": "可用 ",
  "ui_c84f1981": "可用库存",
  "ui_c76115b7": "可用量",
  "ui_a4b8255d": "可直接填写真实美国站店铺 ID，无需先连接 CLI",
  "ui_5d812cfc": "合计金额",
  "ui_97a430e7": "同步店铺",
  "ui_2bf2d833": "同步开始日期",
  "ui_c7f566a3": "同步或导入 FBA 库存",
  "ui_bab63254": "同步或导入销售订单",
  "ui_f3cf0120": "同步数据",
  "ui_7bf5c8c0": "同步时间",
  "ui_360c4eaf": "同步状态",
  "ui_78937f3c": "同步结束日期",
  "ui_f4dd0b94": "同步缓存状态",
  "ui_3967cc72": "同步错误",
  "ui_40dd92f8": "名称",
  "ui_d22852f6": "名称和代码不能为空",
  "ui_1495a3c2": "启用",
  "ui_d36c6941": "启用供应商",
  "ui_84f7b2af": "启用品牌",
  "ui_104bc8eb": "品名 / SKU",
  "ui_89f4b900": "品牌",
  "ui_4b5455ac": "品牌产品",
  "ui_ad53d013": "品牌关联产品",
  "ui_b681b967": "品牌列表",
  "ui_4957f805": "品牌列表.csv",
  "ui_26c4ea85": "品牌名称",
  "ui_68c9ba43": "品牌总数",
  "ui_bd47b32a": "品牌所有者",
  "ui_db1aab39": "品牌状态",
  "ui_446a1275": "品牌详情",
  "ui_89820c56": "品牌说明",
  "ui_34fb0e72": "售价",
  "ui_c298c2cd": "售价、收入、折扣使用售价币种；所有固定成本使用成本币种。平台百分比按折扣后的收入计算。",
  "ui_eda8888c": "售价币种",
  "ui_426380f1": "售后成本",
  "ui_6edb7c68": "商品",
  "ui_293463a8": "商品 / SKU",
  "ui_c4bbf48c": "商品信息",
  "ui_4878549d": "商品名称",
  "ui_ccb5778c": "商品成本",
  "ui_75e7ab66": "商品排行",
  "ui_5e53c03a": "四",
  "ui_35e0aa04": "固定费用",
  "ui_09c22eba": "国家",
  "ui_92e52bbb": "在售",
  "ui_46033c4f": "在售产品",
  "ui_44320dee": "在库总量",
  "ui_7c62ffe1": "在库数量",
  "ui_5e0e5db9": "在途",
  "ui_5f0f75b4": "在途 SKU",
  "ui_dc5bb12c": "在途数量",
  "ui_bc813929": "在途明细",
  "ui_f0ff549f": "在途明细.csv",
  "ui_edf39194": "在途状态",
  "ui_fac2435a": "在途记录",
  "ui_874bddc2": "在途量",
  "ui_e0e9703d": "地址",
  "ui_485a1107": "型号",
  "ui_e59605a9": "城市",
  "ui_be1ed720": "处理中…",
  "ui_2834e28a": "备注",
  "ui_ff3924f3": "备注与标记",
  "ui_b4c81a95": "复核暂存位",
  "ui_a83aa2a2": "多属性产品",
  "ui_94873be1": "头程费用",
  "ui_d32be6f0": "存储位",
  "ui_3af23a3c": "存放规则",
  "ui_4e6ee337": "安全库存",
  "ui_b3c0dfbe": "安全库存数量",
  "ui_0ac5061f": "安全库存设置",
  "ui_1a77d657": "官方 CLI 入口路径",
  "ui_72ffc64c": "实体仓本地记录",
  "ui_590603da": "实盘数量",
  "ui_a09776cb": "实际销售额趋势",
  "ui_b4900b0f": "实际销量排行",
  "ui_b84c6ee8": "宽",
  "ui_d1330b7a": "导入",
  "ui_4fef524a": "导入 CSV / TSV",
  "ui_d3f6c017": "导入 CSV / TSV 文件",
  "ui_c9c71ade": "导入与同步使用相同字段校验，店铺由上方选择。商品报表含 sku、asin、name；订单含 amazon-order-id、purchase-date、sku、quantity，可选 order-total (USD)；FBA 含 sku、asin、available、reserved、inbound。",
  "ui_e7401f2e": "导入平台 CSV 或 TSV",
  "ui_cd8a2430": "导入店铺 ID",
  "ui_df3477b4": "导入文件超过 2 MB",
  "ui_8c00a09a": "导入模板",
  "ui_34321453": "导出",
  "ui_d9e9ec13": "导出 CSV",
  "ui_eced0750": "导出当前结果",
  "ui_8a93968d": "小计",
  "ui_5e93a707": "尚未同步平台数据",
  "ui_d361d086": "层级",
  "ui_cb9c7455": "展开出入库单据",
  "ui_c974dcea": "展开导航",
  "ui_531320d2": "属性",
  "ui_56719a51": "履约费",
  "ui_fa0cf0fc": "州 / 城市",
  "ui_b6be6c2b": "已付款",
  "ui_d84d2b1c": "已作废",
  "ui_d0fcf500": "已保存",
  "ui_7168458c": "已保存到本地",
  "ui_4adb7a1b": "已保存测算方案",
  "ui_ccaf5e4a": "已保存配对",
  "ui_bee374d1": "已删除",
  "ui_5a2fa085": "已到货量",
  "ui_04810193": "已到达",
  "ui_7ef72385": "已占用",
  "ui_685dd3bc": "已发现 ",
  "ui_7d1f48b1": "已发货",
  "ui_00206a11": "已完成",
  "ui_d5888424": "已完整导入，所有记录一次保存",
  "ui_3d6e75e4": "已有平台缓存",
  "ui_326d1e9c": "已满",
  "ui_d2a71ccf": "已用容量",
  "ui_ef39519a": "已载入方案；修改输入后请重新测算",
  "ui_b673405c": "已选 ",
  "ui_69faa163": "已配对",
  "ui_c63fb837": "已配对产品",
  "ui_0a98e8c9": "已配对平台商品",
  "ui_fedca253": "币种",
  "ui_da60df17": "平台 SKU",
  "ui_7253f158": "平台产品配对",
  "ui_bb72aeaa": "平台单号",
  "ui_5ba33666": "平台发货",
  "ui_4b794948": "平台只读订单",
  "ui_90d9c683": "平台商品",
  "ui_58a5c5be": "平台商品标识",
  "ui_d3acdfe3": "平台固定费用",
  "ui_1f82a1cc": "平台已提供费用",
  "ui_89b4913f": "平台标识",
  "ui_3af95747": "平台订单字段只读。以下本地费用按订单币种维护，保存后不被平台同步覆盖。没有费用时不估造利润。",
  "ui_80c3a5fd": "平台费率 %",
  "ui_b9c87d2f": "平台费用",
  "ui_c20b26fd": "库位",
  "ui_eb11b388": "库区",
  "ui_c65ec01f": "库存 SKU",
  "ui_1577c45c": "库存仓库",
  "ui_e28e8e41": "库存分布",
  "ui_b00d27a0": "库存总量",
  "ui_f63e8044": "库存批次数",
  "ui_61a0ed72": "库存明细",
  "ui_da9053ec": "库存明细.csv",
  "ui_a2126e84": "库存概览",
  "ui_cade2c0b": "库存流水",
  "ui_6bac5369": "库存流水.csv",
  "ui_768f57dd": "库存记录使用实体仓提供的数量维护。此页面不提供仓位和出入库单功能；FBA 库存来自平台只读同步。",
  "ui_a80fab44": "库存预警设置",
  "ui_333d1d84": "店铺",
  "ui_a01d1c18": "店铺 / 平台",
  "ui_63b1678d": "店铺 / 数据",
  "ui_3a2a5f25": "开发中",
  "ui_5d62764c": "开始日期",
  "ui_d5636432": "开户银行",
  "ui_f16297c7": "异常",
  "ui_889ae13e": "异常位",
  "ui_8a8c3b5b": "当前业务页面",
  "ui_8d86d160": "当前仓库库存",
  "ui_2ef9c7b6": "当前库存",
  "ui_e0c0c916": "当前筛选范围",
  "ui_1cdbbc8c": "待下单",
  "ui_bf9628d5": "待到货",
  "ui_b44563ee": "待到货量",
  "ui_9fdb4eec": "待发货",
  "ui_cedd2be9": "待发运",
  "ui_72a26acd": "待处理单据",
  "ui_e5b2c6fc": "待提交",
  "ui_684fe971": "快照总量",
  "ui_b4bd8ec5": "快照锁定量",
  "ui_4f071cc9": "总库存",
  "ui_b008e60f": "总量",
  "ui_cf74ef1f": "成本币种",
  "ui_301f85a9": "所属仓库",
  "ui_1f786fa2": "手动同步与导入",
  "ui_51f9c449": "手动输入运费",
  "ui_4e84d49d": "手动运费（留空使用渠道）",
  "ui_7ea37091": "打开的页面",
  "ui_8fe4bc4f": "批次",
  "ui_d8099144": "批量产品状态",
  "ui_f7534abd": "批量修改状态",
  "ui_472f0f6c": "批量修改负责人",
  "ui_29d93553": "批量负责人",
  "ui_2fb62d4c": "折扣",
  "ui_aa7080c6": "拣货位",
  "ui_36f57ed4": "接口状态",
  "ui_6e59511d": "接收中",
  "ui_0eb8572b": "搜索产品 / SKU / 采购单 / 页面",
  "ui_aafa57f9": "搜索名称 / 代码 / 目的国",
  "ui_c20a8440": "搜索当前列表",
  "ui_10e805ae": "搜索物流名称或代码",
  "ui_7ba3e311": "搜索编号、名称或 SKU",
  "ui_cff864bd": "撤销未保存修改",
  "ui_12068c8c": "操作",
  "ui_96a3bb02": "操作人",
  "ui_87aed705": "操作失败，请重试",
  "ui_428b413a": "支付方式",
  "ui_c85a971f": "收入合计",
  "ui_49e96b3a": "收货与物流",
  "ui_4ddfa1f0": "收货人",
  "ui_bce82fad": "收货单",
  "ui_8780b3bc": "收货单详情",
  "ui_d6ee1e17": "收货暂存位",
  "ui_41a94f89": "收货登记",
  "ui_fd05552c": "收货确认登记到货信息，不增加在库。",
  "ui_8d3282e4": "数据同步完成",
  "ui_55e5c049": "数据类型",
  "ui_c3224160": "数量",
  "ui_3edeb1ce": "文件超过 5 MB",
  "ui_1b65c3f7": "新增产品",
  "ui_afde4aa7": "新增仓位",
  "ui_55f6ecf9": "新增仓库",
  "ui_9416e136": "新增供应商",
  "ui_7a606b52": "新增入库单",
  "ui_2578c137": "新增出库单",
  "ui_84468dbe": "新增品牌",
  "ui_ce1fa0f4": "新增多属性产品",
  "ui_da6db1d7": "新增收货单",
  "ui_3ccad027": "新增盘点单",
  "ui_a0a23aa9": "新增配对",
  "ui_6233ecbe": "新建方案",
  "ui_9cb6f84e": "新建采购单",
  "ui_ebcb9936": "方案已删除",
  "ui_609a9a60": "日",
  "ui_9f044de9": "日历月份",
  "ui_b8b60087": "时间",
  "ui_c9175228": "时间范围",
  "ui_ffc67249": "明细 / 编辑",
  "ui_661146e2": "显示平台提供的物流状态。插件不会通过此页面向亚马逊回传或确认发货。",
  "ui_b85328d9": "普通产品",
  "ui_1e2f6e63": "暂无保存方案",
  "ui_7d5b8139": "暂无关联渠道",
  "ui_18a08949": "暂无数据",
  "ui_4cfc9a4e": "暂无测算结果",
  "ui_89703b00": "暂无物流商，请添加或导入",
  "ui_851d0877": "暂无物流渠道，请添加或导入",
  "ui_4be13f3b": "更新时间",
  "ui_26180e18": "更新采购状态",
  "ui_6080f379": "最低计费重量 kg",
  "ui_46e11da8": "最后同步",
  "ui_aa19c3b8": "最后成功时间",
  "ui_5b566f64": "最大容量",
  "ui_08f07985": "最大容量 (件)",
  "ui_fffec5a7": "最近出入库单据",
  "ui_0374d399": "最近单据",
  "ui_028d7824": "最近同步进度",
  "ui_9bf787ac": "最近完成时间",
  "ui_7da5cef3": "有表单草稿",
  "ui_c11ffb7e": "未找到 FBA 商品缓存",
  "ui_88f5f2ff": "未找到仓位",
  "ui_5ed5c6fe": "未找到供应商",
  "ui_6bab8d8a": "未找到此店铺的订单缓存",
  "ui_73c9ca58": "未找到此范围的仓库",
  "ui_50b38422": "未找到该产品",
  "ui_06eece59": "未找到该单据",
  "ui_1243ace7": "未找到该品牌",
  "ui_80062032": "未找到配对记录",
  "ui_32d02f3a": "未找到采购单",
  "ui_3cd656f5": "未设置",
  "ui_527170d4": "未选渠道时使用材积系数 5000、0.5 kg 进位，运费需要手动填写。",
  "ui_ca036f06": "未通过",
  "ui_be43a40b": "未配对",
  "ui_530a4f9a": "未配置",
  "ui_7fc8bc21": "本地",
  "ui_65ce6e4c": "本地 SKU",
  "ui_dc2ec517": "本地 SKU 库存",
  "ui_adfcd162": "本地产品档案",
  "ui_6da7e2ff": "本地仓库",
  "ui_e0019357": "本地供应商资料",
  "ui_2f4fbf00": "本地单位成本 (USD)",
  "ui_fd113d4e": "本地备注",
  "ui_f019d173": "本地数据版本",
  "ui_e9a1bdb4": "本地渠道费率",
  "ui_6af3679e": "本地维护物流资料与费率",
  "ui_bd7b839b": "本地费用合计",
  "ui_59fef234": "本地费用后金额",
  "ui_57c001b6": "本次付款金额",
  "ui_60b41ffe": "本次到货数量",
  "ui_ad9423a3": "材积系数",
  "ui_f9c19f22": "材积系数和重量进位必须大于零，其余费率不能为负数",
  "ui_fb1bd617": "材积重",
  "ui_f03cb5e5": "材质",
  "ui_13277ed7": "条码",
  "ui_598e7169": "条码 / 二维码",
  "ui_0a265550": "来源",
  "ui_54a6db87": "查看 SKU 库存",
  "ui_e021d1f7": "查看三级单据列表 →",
  "ui_efc392a4": "查看仓库库存",
  "ui_62b1d86e": "查看库存明细",
  "ui_1d46d8f7": "查看配对",
  "ui_fa90d80d": "校验并导入",
  "ui_adb6ff2e": "校验并预览",
  "ui_2b3c0504": "核对当前 CLI 配置，不自动切换账号",
  "ui_2a0930d8": "检查 CLI / 授权 / Bridge",
  "ui_a8871ba1": "检查项目",
  "ui_820cd159": "模式",
  "ui_8c18508a": "正在处理…",
  "ui_a467a567": "正在读取…",
  "ui_1655665b": "每 15 分钟",
  "ui_0fe55790": "每 30 分钟",
  "ui_3ec2736b": "每 60 分钟",
  "ui_36532ae0": "每 kg 费率",
  "ui_05aad0c5": "汇率（CNY / USD）",
  "ui_f89dd1f2": "没有匹配结果",
  "ui_61c75ac5": "没有符合筛选条件的记录",
  "ui_f7d99c38": "流水记录由已确认单据生成，保留变更前、变更量与变更后数量。",
  "ui_cfbf9e2a": "测算名称",
  "ui_32571191": "测算已完成，费率来自手动维护",
  "ui_f50ed476": "测算方案",
  "ui_e3a68a01": "测算方案已保存",
  "ui_ffebe400": "测算结果",
  "ui_7f28593b": "测算输入",
  "ui_f6a0d560": "海外",
  "ui_065356d0": "海外 SKU 库存",
  "ui_f1d51ac9": "海外仓",
  "ui_ab6cf85e": "海外仓不提供仓位管理",
  "ui_7808502d": "海外仓不提供出入库功能",
  "ui_0cba99ae": "海外仓库",
  "ui_defd11e8": "海外实体仓",
  "ui_62a0410c": "海外实体仓库存记录",
  "ui_875a99f6": "添加产品行",
  "ui_b2c20985": "添加供应商",
  "ui_cc0bc15e": "添加物流商",
  "ui_cf2c0a95": "添加物流渠道",
  "ui_36828781": "渠道名称",
  "ui_351ddc64": "渠道币种仅支持 CNY / USD",
  "ui_6d8feaf9": "渠道详情",
  "ui_e2e70cf9": "源数据",
  "ui_e733a35f": "物流",
  "ui_7b42d6eb": "物流单号",
  "ui_0fcc695b": "物流商",
  "ui_b65bb124": "物流商列表",
  "ui_3f51bad6": "物流商名称",
  "ui_39bd62f0": "物流商总数",
  "ui_f7610718": "物流商管理",
  "ui_c7af0152": "物流商编辑",
  "ui_acf984e6": "物流商详情",
  "ui_098fff3c": "物流商资料",
  "ui_1ecb47b4": "物流导入",
  "ui_cadbd51a": "物流渠道",
  "ui_cc0c2b54": "物流渠道 →",
  "ui_75a9f3cd": "物流渠道列表",
  "ui_c8ea9339": "物流渠道总数",
  "ui_8f87e52f": "物流渠道编辑",
  "ui_ca6af5d9": "物流渠道资料",
  "ui_be8500fe": "物流状态",
  "ui_ae49e298": "状态",
  "ui_871eacaa": "状态仅支持启用或停用",
  "ui_d1cfcdea": "状态已更新",
  "ui_c5fea0b4": "现结",
  "ui_6a016277": "电话",
  "ui_007ad955": "留空使用宿主运行环境",
  "ui_f4e8c2ac": "登记人",
  "ui_1c1f7be4": "登记付款",
  "ui_9fe520b7": "登记到货",
  "ui_0d3f6522": "登记在途",
  "ui_1cfc4ca4": "登记时间",
  "ui_f15d6cbd": "盘点单",
  "ui_53ae0bcc": "盘点单详情",
  "ui_b9d7fcdd": "盘点调整",
  "ui_2d142825": "目的仓库",
  "ui_9b5da2d6": "目的国",
  "ui_d66dbac6": "确认入库单",
  "ui_a9650573": "确认出库单",
  "ui_2f530b5b": "确认删除",
  "ui_48c7f94b": "确认删除此记录？",
  "ui_2568e12e": "确认删除物流资料",
  "ui_a23889fd": "确认到货登记",
  "ui_849169d4": "确认单据会同时更新库存与库存流水。重复确认不会重复记账。",
  "ui_a9263187": "确认后按实盘数量生成差异流水。",
  "ui_f89b6a04": "确认导入",
  "ui_7e5ebf53": "确认收货单",
  "ui_24632c1d": "确认时间",
  "ui_71eac463": "确认盘点单",
  "ui_1afb50da": "移除",
  "ui_c3265378": "税费",
  "ui_95eba18d": "空闲",
  "ui_49eb8357": "站点",
  "ui_2f2fb6fd": "站点待验证",
  "ui_8e69813a": "筛选物流状态",
  "ui_62a9b93b": "管理状态",
  "ui_26640f43": "类型",
  "ui_8dc5ce21": "粘贴带表头的真实平台导出数据",
  "ui_32791e97": "级别",
  "ui_7c823a69": "组合产品",
  "ui_476d405b": "结束日期",
  "ui_5ea7759a": "结果",
  "ui_151d6530": "结算描述",
  "ui_03eaec17": "结算方式",
  "ui_3880bf48": "维护库存快照",
  "ui_f16dda77": "缓存条数",
  "ui_607348a8": "编辑",
  "ui_7e12f873": "编辑供应商",
  "ui_a5db4a27": "编辑记录",
  "ui_e94502a7": "编辑资料",
  "ui_35c76f7f": "编辑采购单",
  "ui_4df44367": "美国站",
  "ui_fcb21f9d": "美国站平台商品为只读缓存。本地 SKU 配对按店铺和平台商品标识分别保存。",
  "ui_fe92c456": "联系人",
  "ui_0ae7ea8e": "联系电话",
  "ui_1e614294": "自动同步",
  "ui_831401d9": "自发货",
  "ui_0341a526": "自定义时间",
  "ui_8191e7b4": "营销成本",
  "ui_323681c9": "营销费用",
  "ui_6f67eda7": "补货提醒",
  "ui_058f10ea": "覆盖范围",
  "ui_1110c49a": "规格属性",
  "ui_c26e4d36": "规模",
  "ui_8ca4f2ac": "解除配对",
  "ui_c695f2a0": "计算费用",
  "ui_b1992126": "计费重",
  "ui_cad3c7c9": "计费重＝包装毛重、材积重、最低计费重的最大值，向上按重量进位。请填写你实际维护的费率。",
  "ui_18b9e550": "订单",
  "ui_17fcc0c9": "订单商品明细",
  "ui_19de96a9": "订单开始日期",
  "ui_e6db889f": "订单标记",
  "ui_ebe60ae9": "订单状态",
  "ui_d2fdf37e": "订单结束日期",
  "ui_290a67c5": "订单详情",
  "ui_fe4c93d9": "订单费用",
  "ui_10884c8a": "订单金额",
  "ui_bf4d7f7a": "订购时间",
  "ui_fdb2ae81": "记录不存在或已删除",
  "ui_78269554": "详情",
  "ui_12c67c81": "详情 / 确认",
  "ui_886a44c2": "详情 / 编辑",
  "ui_d2d9f1d7": "说明",
  "ui_58c2ed94": "请先测算当前输入",
  "ui_bbc9b905": "请填写完整计费规则和费率",
  "ui_6fa05a29": "请填写测算名称",
  "ui_0bb6d50c": "请选择",
  "ui_25dbed83": "请选择 CSV / TSV 文件或粘贴内容",
  "ui_a650e99d": "请选择 SKU",
  "ui_b6b792ba": "请选择仓库",
  "ui_52164c0a": "请选择已存在的物流商",
  "ui_022b81f6": "请选择平台商品",
  "ui_dee80e21": "请选择店铺",
  "ui_a45010d4": "请选择物流商",
  "ui_735801d5": "请选择美国站店铺",
  "ui_18a03b73": "请选择采购单",
  "ui_93d4b02a": "请选择，或手动填写运费",
  "ui_b5d105de": "读取已授权店铺",
  "ui_0f928208": "读取最新版本后重试",
  "ui_9c71d6b7": "负责人",
  "ui_350342b3": "负责人姓名",
  "ui_5a2b7c8f": "账户名称",
  "ui_aceacc50": "货架",
  "ui_5db02d49": "费率",
  "ui_5724a38f": "费率币种",
  "ui_5b23016f": "费用合计",
  "ui_3666f678": "费用明细",
  "ui_7adb2889": "费用来源",
  "ui_d99f496e": "费用测算",
  "ui_8912b8fb": "费用项目",
  "ui_5e5f414f": "跟进人",
  "title": "跨境 ERP",
  "ui_ef6014b7": "载入",
  "ui_bf19e302": "运费",
  "ui_2c87793b": "运费收入",
  "ui_66457708": "运输方式",
  "ui_a27dfb2b": "运输方式和目的国不能为空",
  "ui_733d9282": "运输类型",
  "ui_4393978c": "近七天",
  "ui_874bfab9": "近三十天",
  "ui_4f864d63": "返回 FBA 库存",
  "ui_792ba0ec": "返回产品列表",
  "ui_0df6b57c": "返回仓位列表",
  "ui_fca03862": "返回仓库列表",
  "ui_ec5d8015": "返回供应商列表",
  "ui_90892402": "返回出入库工作台",
  "ui_606da8e8": "返回列表",
  "ui_b1edf97f": "返回单据列表",
  "ui_40701e6d": "返回品牌列表",
  "ui_10b017ba": "返回配对列表",
  "ui_80dedbb1": "返回采购单列表",
  "ui_d2d10414": "返回销售订单",
  "ui_1f7815c6": "进入费用测算",
  "ui_96f30cc1": "连接与同步",
  "ui_1fc54d83": "连接可用",
  "ui_79fac56f": "连接或导入平台商品",
  "ui_1612f712": "连接或导入美国站订单",
  "ui_9ee139e9": "连接未就绪",
  "ui_c33dbd74": "连接检查结果",
  "ui_43c08728": "连接设置",
  "ui_50c3ae03": "连接设置已保存",
  "ui_534a831f": "选择物流导入文件",
  "ui_ac44aad6": "选择状态",
  "ui_451858fe": "通过",
  "ui_a4d62ab7": "通过官方 ziniao-cli → ZClaw → 已授权美国站店铺页面读取数据。凭据由官方 CLI 管理，不写入插件或浏览器。",
  "ui_9f299a40": "邮箱",
  "ui_4622c225": "邮编",
  "ui_64c89533": "配对",
  "ui_c1a1e5a8": "配对档案",
  "ui_a02f35fa": "配对状态",
  "ui_cc07a43e": "配对详情",
  "ui_98d6fe4d": "配对负责人",
  "ui_f260c793": "配送模式",
  "ui_116bb22a": "配送费用",
  "ui_9a78ef51": "采购",
  "ui_e111d439": "采购产品",
  "ui_0c3e78a9": "采购产品明细",
  "ui_f6ab066f": "采购仓库",
  "ui_300ffa4c": "采购单",
  "ui_e28d4722": "采购单 →",
  "ui_c8e92196": "采购单.csv",
  "ui_e8335d8b": "采购单列表",
  "ui_63a83161": "采购单号",
  "ui_d527de3f": "采购单总数",
  "ui_ee3d1941": "采购单详情",
  "ui_350e6f2b": "采购员",
  "ui_3ba4d83e": "采购备注",
  "ui_6ff97b07": "采购币种",
  "ui_1ef1d286": "采购待办",
  "ui_0efaaa79": "采购总额",
  "ui_ed9a2a1b": "采购总额 ",
  "ui_bb0e15ed": "采购成本",
  "ui_b7a21011": "采购明细",
  "ui_5c1df82c": "采购状态",
  "ui_1dd6e392": "采购记录",
  "ui_c9af52ba": "采购量",
  "ui_62a38ea7": "采购金额",
  "ui_f7b4a042": "重置",
  "ui_c1eb07a1": "重量进位 kg",
  "ui_f561c975": "金额按单件填写；1 USD 对应多少 CNY。费率由你维护，不是官方实时报价。",
  "ui_3d65d9e4": "银行账号",
  "ui_4fc43961": "销售按店铺、日期、币种和已配对产品负责人统计；仓库筛选作用于库存、采购待办和物流。数据缺失时显示“暂无数据”。",
  "ui_88caa692": "销售数量",
  "ui_4fe4a932": "销售订单",
  "ui_294ca68c": "销售订单 →",
  "ui_8f5fb32c": "销售订单.csv",
  "ui_71a1b1f5": "销售订单列表",
  "ui_321ee245": "销售趋势",
  "ui_cdf70d1a": "销售额",
  "ui_1d7675e1": "销售额 (USD)",
  "ui_03e0d7a2": "锁定",
  "ui_48565aa1": "锁定库存",
  "ui_870edd97": "锁定量",
  "ui_ca76613d": "错误信息",
  "ui_f921bcce": "长",
  "ui_943a13ea": "页面未找到",
  "ui_04836272": "预警 SKU",
  "ui_2d65ac25": "预警仓库",
  "ui_6e1aa797": "预警设置",
  "ui_7e0b048f": "预计到货",
  "ui_80c0c9d3": "预计到货日期",
  "ui_f50706e4": "预计到达",
  "ui_388f0418": "首次采集需要完成紫鸟应用授权并登录美国站。采集失败或分页未完成时保留上次成功缓存；本地产品、采购和备注不被同步覆盖。",
  "ui_db76bc54": "首页",
  "ui_3fe5a8b7": "首页物流状态",
  "ui_cc9cd472": "首页补货提醒",
  "ui_5c1f32a7": "高",
  "ui_db4635e0": "默认店铺 ID (逗号分隔)",
  "ui_d2d697d6": "（停用）",
  "ui_7b26f37f": "打样中",
  "ui_4c18c810": "普货",
  "ui_2addc92d": "单品包装",
  "ui_b1fd6cc6": "请先生成并检查规格组合",
  "ui_6ff6a85e": "规格SKU不能重复",
  "ui_53181165": "打印条码",
  "ui_15a81b92": "基础信息",
  "ui_3a116815": "个",
  "ui_7c002555": "件",
  "ui_82839948": "套",
  "ui_702dff99": "箱",
  "ui_351a4e57": "库存属性",
  "ui_5faa30fb": "开发状态",
  "ui_2feb54ed": "产品标签",
  "ui_42f1a31c": "多个标签用逗号分隔",
  "ui_ed9f065b": "产品条码",
  "ui_f0448c17": "产品图片",
  "ui_611b294d": "主图在产品列表展示。支持PNG/JPEG/WebP，每张不超过500KB，最多4张。",
  "ui_235c2ece": "删除第",
  "ui_4f6f26f2": "张图片",
  "ui_57135273": "设为主图",
  "ui_4be1eda8": "上传产品图片",
  "ui_10123535": "图片需为PNG/JPEG/WebP且每张不超过500KB",
  "ui_19794731": "最多4张图片",
  "ui_ddc0de2f": "图片读取失败",
  "ui_b21dd88d": "采购与供应商",
  "ui_abda3d7f": "采购交期 (天)",
  "ui_05117951": "供应商报价",
  "ui_be3d306a": "1688采购链接",
  "ui_e4bb833a": "包装与物流",
  "ui_f16f21a2": "包装类型",
  "ui_9d4c6865": "套装包装",
  "ui_45336d36": "无包装",
  "ui_dc4ce9d8": "单箱数量",
  "ui_07360ec0": "外箱尺寸",
  "ui_1f7496fe": "外箱重量 (kg)",
  "ui_84a7e06f": "默认头程费用",
  "ui_07aa0ebd": "创建日期",
  "ui_94b55f1e": "产品备注",
  "ui_97615e69": "填写属性名与逗号分隔的取值，生成全部组合；保存时一次提交所有SKU。",
  "ui_b979c3f7": "例如红色,蓝色",
  "ui_0aa8530f": "移除属性",
  "ui_b8f74fa7": "添加规格属性",
  "ui_2df06be4": "生成规格组合",
  "ui_9a9307db": "规格组合",
  "ui_9dc36a4f": "属性组合",
  "ui_ede93153": "规格信息",
  "ui_2b200a85": "产品状态",
  "ui_5941edc0": "采购交期",
  "ui_9f1c4430": "操作未保存，请查看错误并保留当前输入",
  "ui_dd769c77": "按 SKU",
  "ui_6ab9b709": "按 SPU",
  "ui_0763f1d6": "分类筛选",
  "ui_a1054434": "全部分类",
  "ui_ac3d18bc": "属性筛选",
  "ui_e767dd96": "全部属性",
  "ui_8abf18c1": "品牌筛选",
  "ui_570c07a3": "全部品牌",
  "ui_8d5aad56": "产品状态筛选",
  "ui_cdb6ba4c": "负责人筛选",
  "ui_57a44a94": "全部负责人",
  "ui_22a94da2": "搜索产品名称 / SKU / 条码",
  "ui_dbdccc35": "更多筛选",
  "ui_7ed3bd8d": "创建开始日期",
  "ui_2dfe0a25": "创建结束日期",
  "ui_2779eb55": "开发状态筛选",
  "ui_56408792": "供应商筛选",
  "ui_10524d5c": "产品标签筛选",
  "ui_a3520746": "包装类型筛选",
  "ui_ee9f4037": "当前按 ",
  "ui_ec7a295b": " 查看",
  "ui_04e50f69": "同步图片",
  "ui_9f07d2ce": "更多操作",
  "ui_3630e189": "添加产品标签",
  "ui_92cc9d93": "删除产品标签",
  "ui_19ef1b61": "删除图片",
  "ui_fb89413e": "同步产品规格",
  "ui_623feb59": "添加1688配对",
  "ui_3b2ee82d": "已选择 ",
  "ui_c90eaab2": " 个产品",
  "ui_68239e7d": "当前筛选 ",
  "ui_b7188f93": " 个；表头仅勾选当前筛选结果",
  "ui_d24c10d3": "图片",
  "ui_094afb41": "型号 / 单位",
  "ui_310a4bde": "属性 / 材质",
  "ui_7b7a4963": "分类 / 品牌",
  "ui_3ddb0cf3": "负责人 / 时间",
  "ui_d7037b04": "批量产品操作",
  "ui_3efd69d1": "批量编辑产品",
  "ui_169bfc16": "确认删除产品",
  "ui_623ec3a4": "确认删除图片",
  "ui_e7260f31": "将对已选择的 ",
  "ui_767d4f46": " 个产品操作。",
  "ui_7a035624": "批量编辑字段",
  "ui_95b848c7": "批量编辑值",
  "ui_ee554c92": "批量标签",
  "ui_31360350": "保存采购链接，不连接或修改1688平台。",
  "ui_0c64f478": "确认批量操作",
  "ui_823bb38b": "产品档案.csv",
  "ui_b8685257": "暂无图片",
  "ui_16673aa5": "导入产品档案",
  "ui_8b324e43": "产品导入模板.csv",
  "ui_53f7eaa4": "CSV / TSV，按本地SKU新增或更新，最多1000条。品牌和供应商填写已存在的ID。全部记录校验成功后一次保存。",
  "ui_2f037167": "选择产品文件",
  "ui_82c67758": "文件不能超过4MB",
  "ui_3b641f9e": "产品导入内容",
  "ui_d4d8fd93": "保存失败，原有数据和导入内容已保留",
  "ui_cc6eda86": "确认导入产品",
  "ui_f2b8427b": " 条产品待导入",
  "ui_843ad1f1": "产品导入预览",
  "ui_38eaf01e": "产品条码预览",
  "ui_bb89341b": "产品条码预览 · CODE128",
  "ui_40c85eb6": "每个产品标签份数",
  "ui_0569da7c": "打印窗口被阻止，请下载打印文件后打开",
  "ui_e89222c5": "打开打印窗口",
  "ui_5167dc11": "产品条码打印.html",
  "ui_d408db31": "下载打印文件",
  "ui_76b3b50f": "同步产品字段",
  "ui_50619b06": "仅从已配对店铺的真实商品缓存补齐空值，已有本地图片、规格和净毛重、尺寸、成本均保留。",
  "ui_c3ebcd0f": "图片规格同步店铺",
  "ui_2de5e589": "请选择已配对美国站店铺",
  "ui_1bb964c8": "规格包含型号、单位、材质及库存属性。页面或报表未提供字段时不会显示同步成功。",
  "ui_5954b583": "商品缓存已刷新，请确认补齐字段",
  "ui_2f7db6b3": "先只读刷新平台商品",
  "ui_d0be57b7": "没有完成字段补齐，请查看页面错误",
  "ui_bac5fdc9": "从缓存补齐字段",
  "ui_008a015f": "外箱尺寸长 (cm)",
  "ui_2b01755a": "外箱尺寸宽 (cm)",
  "ui_d4efd1df": "外箱尺寸高 (cm)",
  "ui_b113d0cd": "规格属性名 1",
  "ui_7e1d46d6": "规格属性名 2",
  "ui_59f78016": "规格属性名 3",
  "ui_fe359dc2": "规格属性值 1",
  "ui_8cecf8c8": "规格属性值 2",
  "ui_651ef5ff": "规格属性值 3",
  "ui_185c6be7": "所属店铺",
  "ui_1d8c7e68": "加急",
  "ui_b5141d3d": "是",
  "ui_0c70665b": "否",
  "ui_19aa8ecf": "提交采购单",
  "ui_2cc96dca": "下单采购单",
  "ui_7bfb1fe9": "标记已收货",
  "ui_c57046f7": "作废采购单",
  "ui_959e92fa": "打印采购单",
  "ui_b1c9b147": "含税单价",
  "ui_b2db0d03": "操作记录",
  "ui_0bfa1e3e": "采购操作记录",
  "ui_08a85f4a": "提交",
  "ui_b290cc7c": "下单",
  "ui_49d8eba7": "已收货",
  "ui_d1a61d66": "作废",
  "ui_ca6d0128": "原状态",
  "ui_b4520f65": "新状态",
  "ui_d85f75cf": "只允许已下单的待到货采购单登记收货；登记只记录实收量，库存由入库单确认后增加。",
  "ui_169707dd": "查看采购单详情",
  "ui_58e33250": "已完成或已作废采购单不能编辑",
  "ui_2027c1b9": "请添加采购商品",
  "ui_21855466": "保存采购单修改",
  "ui_fd95c214": "生成采购单",
  "ui_3872115a": "撤销采购修改",
  "ui_7431ceb4": "生成后持久保存到待提交列表，再提交、下单和登记收货。产品单价为含税单价，额外税费单独汇总。",
  "ui_e8df0587": "基本信息",
  "ui_47d95068": "留空自动生成",
  "ui_ade9f5ce": "请选择供应商",
  "ui_fe55c863": "请选择采购仓库",
  "ui_1fb56359": "未关联店铺",
  "ui_efc8fdb3": "采购商品",
  "ui_70aa1f77": "供应商报价 · 单价含税",
  "ui_3c5eea71": "选择可采购商品",
  "ui_05d1a642": "添加采购商品",
  "ui_8e0f670f": "采购商品编辑",
  "ui_0388491a": "采购数量",
  "ui_d7f761d2": "商品金额",
  "ui_91b4bb41": "移除采购商品",
  "ui_3e02a381": "已有到货、付款或关联作业，商品行及供应商、仓库保留原值。",
  "ui_5a7b70de": "费用与备注",
  "ui_43d1a14f": "优惠金额",
  "ui_49ea6d1d": "额外税费",
  "ui_243b3cd0": "标记为加急采购",
  "ui_17fcb43c": "金额汇总",
  "ui_ba66d8e9": "采购运费",
  "ui_68704317": "批量提交",
  "ui_fdd3cfda": "批量下单",
  "ui_acb6bb97": "批量已收货",
  "ui_d6ed15fd": "批量作废",
  "ui_7c3fe469": "待到货数量",
  "ui_dafe9028": "执行中采购未付",
  "ui_e9c85eb5": "已下单未付，币种分开统计",
  "ui_37af11fb": "导入采购单",
  "ui_956038d8": "到货状态",
  "ui_18859edc": "未到货",
  "ui_d4feda5d": "部分到货",
  "ui_11578e44": "全部到货",
  "ui_116bbd76": "未付款",
  "ui_5aab6eac": "部分付款",
  "ui_917010af": "国家（地区）",
  "ui_bf2b489e": "采购员筛选",
  "ui_106c73f5": "重置采购筛选",
  "ui_59f703d9": "采购创建开始日期",
  "ui_f4a5eade": "采购创建结束日期",
  "ui_5cdb1e92": "采购单号 / SKU / 商品名称",
  "ui_8952167c": "仅加急采购",
  "ui_31562b8c": " 笔",
  "ui_524ce379": "表头仅勾选当前筛选结果",
  "ui_54570af4": "导出采购单",
  "ui_869bf38a": "预计到货 ",
  "ui_6cab0cbd": "另 ",
  "ui_880186e8": " 个SKU",
  "ui_6f0546de": "付款",
  "ui_6b4dce44": "确认采购操作",
  "ui_36f33ada": "确认",
  "ui_8f853fb0": "本次处理 ",
  "ui_a2784c5d": " 笔采购单。全部校验成功后一次保存。",
  "ui_87dca0f0": "将剩余待到货数量全部登记为已收货，不直接增加仓库库存。实际分批到货请进入详情登记。",
  "ui_22c5365d": "保留采购单及操作历史。已有到货、付款或关联作业单据时不能作废。",
  "ui_8a4e9de0": "待处理采购单",
  "ui_82b7cf40": "当前状态",
  "ui_4eb350bc": "操作没有保存，请核对页面错误；选择和原资料已保留",
  "ui_79b0ec40": "采购单导入模板.csv",
  "ui_013de708": "下载采购模板",
  "ui_af50166f": "CSV / TSV，每行一个SKU；相同采购单号合并。供应商和仓库填写本地ID，全部校验后生成待提交采购单，不覆盖已有采购单。",
  "ui_7a4a1e94": "选择采购文件",
  "ui_9901dee9": "采购导入内容",
  "ui_5caf6545": "校验采购导入",
  "ui_abfa6462": "采购单未保存，导入内容已保留",
  "ui_cf33c74e": "确认导入采购单",
  "ui_394e62c3": "采购导入预览",
  "ui_84bec901": "采购单打印预览",
  "ui_d9bc4fa3": "将打印 ",
  "ui_3c9ffd51": " 笔已保存的采购单及真实商品明细。",
  "ui_f3dcc289": "打印窗口被阻止，请下载采购打印文件",
  "ui_e0535aa1": "打开采购打印窗口",
  "ui_d88ac8a9": "采购单打印.html",
  "ui_90e21e90": "下载采购打印文件",
  "ui_f4ee748e": "Amazon FBA · 美国站只读缓存。平台在库与实体海外仓独立统计，在途不计入在库，待发货属于预留。",
  "ui_9142bc15": "FBA站点",
  "ui_9b6903c5": "搜索 SKU 或 ASIN",
  "ui_b1402d73": "SKU / ASIN / 商品名称",
  "ui_867a25f9": "FBA库存状态",
  "ui_296de0e3": "正常",
  "ui_b52e4528": "缺货",
  "ui_680ed9bf": "低库存",
  "ui_e905196b": "FBA在库总量",
  "ui_7a4ed324": "可售",
  "ui_2f95feba": "预留",
  "ui_30610420": "待发货（含在预留）",
  "ui_7b19200d": "在途 / 补货中",
  "ui_e6d9de3b": "隐藏零在库",
  "ui_639de58e": "成本",
  "ui_857ca2a7": "店铺 / 站点",
  "ui_254c0d76": "库存状态",
  "ui_908d92ca": "在库优先按可售 + 预留 + 不可售计算；缺项时只显示来源提供的报告总量，缺失数量或成本不补零。成本按每行维护币种展示，不混币种合计。",
  "ui_6810caec": "查看海外仓 SKU 库存",
  "ui_71246ef0": "FBA仓储中心",
  "ui_151e774d": "成本信息",
  "ui_db80f6df": "FBA 库存成本",
  "ui_6c130d37": "预留（含待发货）",
  "ui_177ca092": "在途（在库外）",
  "ui_489ac430": "单位成本",
  "ui_99f0b65b": "成本金额",
  "ui_fab1bdd6": "FBA在库分布",
  "ui_e7bed865": "在途与库存预警",
  "ui_e27600b1": "预警阈值",
  "ui_468c2a02": "补货缺口",
  "ui_24415e5f": "查看海外仓备货",
  "ui_75bf794c": "FBA本地资料",
  "ui_1db45a9f": "本地单位成本",
  "ui_ddcf2811": "FBA成本币种",
  "ui_1526387f": "FBA安全库存",
  "ui_9cc71343": "FBA本地备注",
  "ui_206e46fc": "店铺 / FNSKU",
  "ui_64e3b343": "次品量",
  "ui_88bb2227": "待检量",
  "ui_75d5781e": "预警",
  "ui_2663fc13": "库存店铺",
  "ui_c69c050a": "库存分类",
  "ui_6f0aa7c7": "库存负责人",
  "ui_df12d18a": "库存国家",
  "ui_2695cb0f": "仓库类型",
  "ui_9b9fefa6": "本地仓",
  "ui_3955a15e": "库存开始日期",
  "ui_3efdca6e": "库存结束日期",
  "ui_8afda5e3": "库存搜索字段",
  "ui_0b0d512f": "综合搜索",
  "ui_1bb4451d": "搜索库存",
  "ui_bcd3b457": "名称 / SKU / 批次",
  "ui_3e7e5d11": "库存预警状态",
  "ui_f95ea7f4": "未启用",
  "ui_d7870c11": "库存SKU数",
  "ui_2a34a498": "仓库库存分布",
  "ui_2ce2ed31": "总量 ",
  "ui_6df26516": " · 可用 ",
  "ui_f121ab74": "需要关注",
  "ui_afb2a3d0": "低库存对象 ",
  "ui_7aaf96ad": " 个",
  "ui_34375d48": "查看在途明细",
  "ui_17056ee0": "查看完整库存",
  "ui_a8efabbf": "库存报表.csv",
  "ui_7f1571c7": "导出报表",
  "ui_54a83937": "导入库存",
  "ui_17884244": "生成报表",
  "ui_00ba8439": "设置安全库存",
  "ui_74da6002": "库存质检调整",
  "ui_5de4d00a": "仓库库存",
  "ui_f73df8c2": "SKU库存",
  "ui_eef033eb": "同仓相同SKU合并显示",
  "ui_7af9c378": "隐藏零库存",
  "ui_f1ebe2c3": "库存报表",
  "ui_f033d0ed": "返回库存明细",
  "ui_246888cb": "未找到此范围的库存对象",
  "ui_d60bb115": "批次明细",
  "ui_b950d26c": "SKU批次明细",
  "ui_e4f6a0c6": "仓库与店铺库存",
  "ui_ee064c80": "导出流水",
  "ui_b7404b0f": "流水仓库",
  "ui_07ab1ce7": "流水业务类型",
  "ui_1860a3dd": "流水开始日期",
  "ui_9471a3cf": "流水结束日期",
  "ui_32983b08": "搜索库存流水",
  "ui_dc42dd16": "预警店铺",
  "ui_dd8b0219": "未指定店铺 / 通用规则",
  "ui_11a3f458": "启用库存预警",
  "ui_118e9623": "检查周期（天）",
  "ui_a5827533": "站内提醒负责人",
  "ui_44e26638": "预警备注",
  "ui_f7e6a5f1": "当前库存与预警预览",
  "ui_83d742a8": "当前可用库存",
  "ui_8867125b": "当前缺口",
  "ui_ae107032": "提醒负责人",
  "ui_1d283c0d": "提醒在插件库存列表中展示，不发送外部通知。检查周期作为本地规则保存。",
  "ui_6e7065be": "检查周期",
  "ui_0640e3ce": "导出明细",
  "ui_b829be72": "待入库数量",
  "ui_6b4f6acf": "待入库",
  "ui_2bfa8a13": "已入库",
  "ui_061df230": "运输中",
  "ui_bbf52c66": "在途目的仓库",
  "ui_f1cf31ce": "搜索在途明细",
  "ui_1b28ec53": "在途单号",
  "ui_f43284b8": "来源仓库",
  "ui_7409a608": "未指定",
  "ui_659ba606": "在途店铺",
  "ui_6b75a353": "未关联",
  "ui_19a5ef59": "承运商",
  "ui_54904bf8": "发运时间",
  "ui_e8c78d21": "在途负责人",
  "ui_016b8fa3": "在途与在库分开；标记已入库不自动增加库存，本地通过入库单、海外通过实际快照维护，避免重复计数。",
  "ui_f28ef412": "快照调整",
  "ui_f37a24b9": "质检调整",
  "ui_3903c7d1": "快照记录",
  "ui_e9b34411": "维护实际库存快照并生成差异流水，独立于FBA，不提供仓位或出入库单。",
  "ui_2dbf33e8": "快照店铺ID",
  "ui_b7880dfa": "快照调整原因",
  "ui_140bd49d": "未分批",
  "ui_f4c51c93": "已盘点",
  "ui_fef96e34": "已撤销",
  "ui_4dbcdec8": "已驳回",
  "ui_c335828b": "作业数量趋势",
  "ui_25a0e021": "作业待办",
  "ui_436e0440": " 笔待处理",
  "ui_4742adaf": "账面数量",
  "ui_0d111522": "差异数量",
  "ui_cb43962e": "通知收货量",
  "ui_e66545e7": "收货量",
  "ui_67bad32b": "已检量",
  "ui_b02a8253": "可用出库量",
  "ui_3e022a73": "次品出库量",
  "ui_609a5d07": "待发货量",
  "ui_d51b17f6": "入库量",
  "ui_a294f37d": "良品量",
  "ui_99f074f3": "作业没有保存，请核对页面错误；原数据保持。",
  "ui_31def053": "作业单号",
  "ui_b18685ef": "作业店铺ID",
  "ui_2174fb01": "作业批次",
  "ui_c61620cf": "当前账面数量 ",
  "ui_80ed2cf4": "，开始盘点时保存范围快照。",
  "ui_411b7cd0": "次品数量",
  "ui_9b7ae052": "待检数量",
  "ui_58381120": "作业加急",
  "ui_b38d5e95": "保存单据修改",
  "ui_8ea43f18": "打印单据",
  "ui_bdc673c2": "创建人",
  "ui_c6f39873": "开始盘点",
  "ui_5e8577c4": "提交审批",
  "ui_43cab215": "编辑商品明细",
  "ui_a21edf9d": "驳回收货单",
  "ui_fd8396cb": "撤销 / 作废单据",
  "ui_b718141c": "查看仓位",
  "ui_3efd1b39": "收货不增加在库；入库 / 出库 / 盘点在确认时原子更新库存和流水，重复确认不重复记账。",
  "ui_bc50110d": "导出单据",
  "ui_b683290e": "单据仓库筛选",
  "ui_9e29cc8b": "单据类型筛选",
  "ui_e6087de9": "单据开始日期",
  "ui_eb085709": "单据结束日期",
  "ui_10c94164": "批量操作",
  "ui_1bd1a3f1": "盘点单号",
  "ui_d5cda39a": "单号 / 类型",
  "ui_e8d551c9": "仓库 / 店铺",
  "ui_3f7cfe38": "盘点人",
  "ui_d7bfe7b5": "打印",
  "ui_d28011fd": "确认作业操作",
  "ui_ff5b8047": "批量操作 · ",
  "ui_9d8d69db": " 笔单据，全部校验后一次保存。",
  "ui_a52c091c": "作业操作",
  "ui_3497bfaa": "提交单据",
  "ui_e5d036ec": "确认盘点差异",
  "ui_e05e5529": "审批通过并确认收货",
  "ui_abf1db26": "确认作业",
  "ui_089e6ed3": "驳回",
  "ui_5f9c20c5": "撤销 / 作废",
  "ui_1dc41ec5": "Amazon · 美国站 · 平台只读缓存，本地资料独立保存",
  "ui_dddf9d1b": "已发货 / 已完成",
  "ui_8c20e7fe": "售后跟进",
  "ui_0ba9fc75": "售后中",
  "ui_3a7be95f": "自发货 / 平台发货",
  "ui_f8df3493": "同步订单",
  "ui_28dbc9f3": "导出订单",
  "ui_91088770": "平台",
  "ui_db25412e": "自发货 / FBM",
  "ui_00903810": "平台发货 / FBA",
  "ui_6def4cca": "订单类型",
  "ui_9fcb6872": "普通订单",
  "ui_a980c975": "换货订单",
  "ui_3ed62b74": "补发订单",
  "ui_8ba29356": "订单搜索字段",
  "ui_96885479": "订单单号",
  "ui_c237b665": "收件人",
  "ui_bccaa817": "搜索销售订单",
  "ui_7681f84f": "订单标记筛选",
  "ui_9c04d57f": "无标记",
  "ui_becfbebc": "重点关注",
  "ui_f27afa5e": "优先发货",
  "ui_26963572": "标记",
  "ui_7378abf1": "添加备注",
  "ui_a6e6aeb9": "商品信息 / 品名 / SKU",
  "ui_a1243cc8": "订单金额 / 利润",
  "ui_f079fef5": "预计利润 ",
  "ui_c23c00ba": "发货 ",
  "ui_9eaf7ca6": "收件信息",
  "ui_eb61d3ff": "买家留言 / 备注",
  "ui_c88ee451": "筛选订单金额 ",
  "ui_1613e91d": "暂无数据（部分金额缺失）",
  "ui_965b16da": "订单操作记录",
  "ui_9fad24e2": "记录",
  "ui_798568c9": "发货",
  "ui_c0b3fbff": "完成",
  "ui_7774b506": "订单概览",
  "ui_96c3b122": "商品明细",
  "ui_b08e0169": "站点 / 币种",
  "ui_c1b59a45": "最晚发货时间",
  "ui_d7a5f76d": "最近同步",
  "ui_c9a31170": "代收税额",
  "ui_f1c91e1d": "退款",
  "ui_a40050cb": "预计利润",
  "ui_59d1e357": "预计利润率",
  "ui_205b7d01": "查看完整收货与物流",
  "ui_564cd2a3": "管理备注与标记",
  "ui_2d1b6409": "费用使用订单币种。费用、代收税额或退款不完整时利润保持暂无数据；本地核对值不改变平台金额。",
  "ui_bd8ff7c2": "订单费用明细",
  "ui_b97e701f": "本地核对代收税额",
  "ui_b1cb24fc": "本地核对退款",
  "ui_db428523": "金额与预计利润",
  "ui_3e8ff34d": "净收入（不含税）",
  "ui_71958b27": "恢复已保存费用",
  "ui_d88c6ccc": "平台物流",
  "ui_0cadc29e": "发货信息",
  "ui_e2777c78": "发货仓库",
  "ui_b2cd6007": "保存物流信息",
  "ui_002f5698": "平台发货、未付款和已取消订单仅查看；本地回填不通知平台，也不扣减库存。",
  "ui_133fb6dd": "配送状态",
  "ui_1f1ba55e": "内部备注",
  "ui_50ddb892": "收起译文",
  "ui_a5bfc8b6": "查看译文 / 填写译文",
  "ui_07160e36": "此处保存人工核对译文，不自动生成翻译。",
  "ui_845e4779": "本地核对译文",
  "ui_a560dbbc": " 条已保存记录",
  "ui_b5718489": "打印窗口被阻止，请下载打印文件",
  "ui_dff8b1cd": "打印记录",
  "ui_0f3a59a8": "导入需要1至1000条库存",
  "ui_d8a3b72c": "请使用库存导入模板",
  "ui_e3538c45": "字段数量不一致",
  "ui_eeb5cf5f": "仓库不属于当前范围",
  "ui_38cb32c3": "本地SKU不存在",
  "ui_0c75e49c": "库存数量不能为空",
  "ui_ec526ad0": "库存数量需为非负数",
  "ui_cb62ebd6": "当前",
  "ui_1595f38d": "海外实体仓快照会生成差异流水",
  "ui_33edb09f": "本地库存仅支持无流水的期初导入，后续请用入库或盘点",
  "ui_0e3fb4a2": "。全部校验后一次保存。",
  "ui_0de85333": "库存导入模板.csv",
  "ui_2dd533bc": "下载库存模板",
  "ui_4fb65dfa": "选择库存文件",
  "ui_56696d23": "库存导入内容",
  "ui_0bb56048": "校验库存导入",
  "ui_b4577f06": "库存未保存，请核对页面错误",
  "ui_09853504": "确认导入库存",
  "ui_249617ce": "库存导入预览",
  "ui_c99ed4cb": "库存总量保持，调整次品及待检量并记录流水。",
  "ui_628438c3": "质检没有保存，请核对页面错误",
  "ui_fd59ab01": "质检库存记录",
  "ui_76896422": "无仓位",
  "ui_cbfa609c": "质检后次品量",
  "ui_b31ff5c7": "质检后待检量",
  "ui_11a430a8": "质检调整原因",
  "ui_4f0353ab": "保存质检调整",
  "ui_7d624abe": "仓库名称 / 编码",
  "ui_faa9184e": "所在地区",
  "ui_24fdf863": "仓位数",
  "ui_9ec2a8ae": "SKU数",
  "ui_c9d062cc": "可用数量",
  "ui_53788fa7": "锁定数量",
  "ui_d130e58d": "仓容占用",
  "ui_d735141a": "未设置容量",
  "ui_0fb688b7": "流水",
  "ui_95d6dc1b": "仓库库存流水",
  "ui_4cd9b687": "仓库流水.csv",
  "ui_7ee726db": "返回仓库明细",
  "ui_efed8fd8": "SKU / 单号 / 批次",
  "ui_37f4f55c": "编辑仓库",
  "ui_b7489c5f": "管理仓位",
  "ui_2a701b69": "仓位分布",
  "ui_e53ee671": "仓库仓位分布",
  "ui_62791617": "剩余容量",
  "ui_fe5d8477": "仓库报表",
  "ui_14cf62d1": "仓库筛选",
  "ui_0388c38f": "仓库状态筛选",
  "ui_b63e8811": "多SKU混放",
  "ui_b297b057": "不同批次混放",
  "ui_eb60dec9": "仓位编码 / 名称",
  "ui_cd9784b6": "位置 / 类型",
  "ui_7bb29ea9": "编辑仓位",
  "ui_44cb4752": "打印仓位标签",
  "ui_2549596d": "状态原因",
  "ui_4a044484": "不允许",
  "ui_ce7ef28b": "允许",
  "ui_334cd24f": "允许存放范围",
  "ui_4ed2293b": "可拣数量",
  "ui_d79f6219": "管理状态筛选",
  "ui_462954e7": "未填写库区",
  "ui_43df344d": "未填写货架",
  "ui_ee618f2d": "关闭错误提示",
  "ui_ddb96887": "头程运费测算",
  "ui_4fb16c17": "按箱规计算整票运费，派送方式及费用来自物流渠道。固定费用整票收取一次，每箱分别比较毛重与材积重并按渠道规则进位。",
  "ui_02eee34b": "请选择已维护费用的渠道",
  "ui_f2251381": "派送方式",
  "ui_9989c605": "请先选择物流渠道",
  "ui_d4f835c5": "结算货币",
  "ui_828ef940": "渠道货币",
  "ui_702171c4": "单品总数量",
  "ui_26b6f731": "总箱数",
  "ui_9244c7fe": "总方数 m³",
  "ui_935a9c37": "渠道费用：",
  "ui_7f051905": "未填写",
  "ui_053f98c9": "；整票固定费用 ",
  "ui_adb174b0": "。材积系数 ",
  "ui_e4949e50": "箱规 ",
  "ui_15e22c81": "移除箱规 ",
  "ui_e9722902": "箱数",
  "ui_b3bb0010": "每箱单品数量",
  "ui_68935af2": "每箱包装毛重",
  "ui_c55b878a": "磅 lb",
  "ui_36ca594a": "厘米 cm",
  "ui_0837b199": "英寸 in",
  "ui_fa60a7bf": "增加箱规",
  "ui_f798f6f9": "头程运费已计算",
  "ui_7de28f4b": "计算头程运费",
  "ui_793b5bc4": "头程测算结果",
  "ui_317f5549": "整票运费",
  "ui_81f9bff1": "单品分摊运费",
  "ui_88faa325": "平均每箱运费",
  "ui_e297347d": "计费重量 kg",
  "ui_06fd2835": "总件数",
  "ui_1d3390e3": "总包装毛重 kg",
  "ui_d9b040bd": "总材积重 kg",
  "ui_844fa14f": "渠道原币运费",
  "ui_2eac230a": "结算汇率",
  "ui_15f0a1b0": "头程运费箱规明细",
  "ui_51fbf4db": "箱规",
  "ui_bcd81d71": "件数",
  "ui_eecbdadc": "毛重 kg",
  "ui_c1df6a8c": "材积重 kg",
  "ui_4c203c04": "计费重 kg",
  "ui_95dfa831": "方数 m³",
  "ui_8d0964c8": "原币与结算币金额分别显示，换汇使用未舍入金额后按分舍入。单品分摊为显示值，汇总以整票运费为准。",
  "ui_0e5809e9": "方案类型",
  "ui_50c272e4": "头程运费",
  "ui_c89a5ef3": "历史费用方案",
  "ui_ffc62430": "金额",
  "ui_60343e92": "历史方案",
  "ui_5e081640": "历史方案保留原计算口径；新建方案使用头程运费计算。",
  "ui_8be616e2": "删除测算方案",
  "ui_3172ff9a": "确认删除测算方案",
  "ui_3a95f927": "日期按入库日期筛选现有库存，不代表历史时点库存；缺少入库日期 ",
  "ui_74d253ee": " 条，选择日期后不计入。合并记录按实际匹配批次汇总。",
  "ui_602bf43e": "返回全部日期记录",
  "ui_90ef863e": "查看无入库日期记录",
  "ui_f991f78d": "派送方式和目的国不能为空",
  "ui_a340448a": "每 m³ 费率",
  "ui_e6624a28": "进入头程运费测算",
  "ui_50e69a96": "计费方式",
  "ui_b0dad7ae": "按重量 kg",
  "ui_852de1ef": "按方数 m³",
  "ui_99851429": "导入供应商",
  "ui_0006d696": "新增",
  "ui_3e3f6bc0": "列表.csv",
  "ui_460b3574": "不可用",
  "ui_275c88bb": "返回有效资料",
  "ui_07d8163c": "已归档资料",
  "ui_7abafb81": "供应商代码 / 名称 / 联系人",
  "ui_83d7d896": "品牌名称 / 所有者",
  "ui_e562f16b": "供应商规模",
  "ui_d2730fac": "供应商级别",
  "ui_df4c4789": " 家",
  "ui_e0534b8a": "恢复",
  "ui_599d015e": "停用或归档保留历史关联；有关联的资料删除后归档，可恢复。",
  "ui_3665d8ee": "不可用品牌禁止新关联，已有产品仍保留原品牌。",
  "ui_1be12111": "对已选择的 ",
  "ui_a2071343": " 家执行",
  "ui_2745043d": "删除（有关联时归档）",
  "ui_2316a99b": "。全部校验后保存。",
  "ui_7cc2d124": "CSV / TSV，按 ID 或代码更新，最多1000条，全部校验后保存。",
  "ui_5bc90b9a": "供应商导入模板.csv",
  "ui_f0d3ef14": "下载供应商模板",
  "ui_b19493bf": "供应商导入文件",
  "ui_8ff56cb3": "供应商导入内容",
  "ui_cb3ddb8a": "确认导入供应商",
  "ui_4af22498": "取消新增",
  "ui_7d432cf3": "品名",
  "ui_b8c43947": "外箱重量",
  "ui_2996ebaa": "编辑产品",
  "ui_b5c1ae6b": "产品概览",
  "ui_fc2b8884": "未设置品牌",
  "ui_54b89f90": "未分类",
  "ui_a745633b": " · 产品负责人：",
  "ui_5b2160bb": "资料完整度",
  "ui_09ca33ef": "平台配对",
  "ui_a076c575": "产品基本资料",
  "ui_513d26fc": "图片与产品条码",
  "ui_220084f3": "暂无有效条码",
  "ui_91546202": "产品图片 ",
  "ui_e9e0fdc2": " 张",
  "ui_17c84b1f": "关键采购与包装信息",
  "ui_319dfac3": "产品操作记录",
  "ui_cee24ecb": "返回产品详情",
  "ui_700c885f": "图片上传中…",
  "ui_3222cbbc": "主图在产品列表展示。支持JPG、PNG、GIF，每张不超过5MB，最多100张，长宽各不超过10000像素。",
  "ui_b78bab59": "最多100张图片",
  "ui_8f71702f": "图片上传服务尚未加载",
  "ui_ae43d3b9": "每张图片不能超过5MB",
  "ui_67e403a2": "图片损坏，无法解码",
  "ui_1e9e3797": "返回有效产品",
  "ui_177795a0": "已归档产品",
  "ui_30faedf5": "恢复产品",
  "ui_cda5b6e9": "确认归档删除产品",
  "ui_220c22d1": "产品将归档隐藏，历史记录保留，可在已归档中恢复。",
  "ui_cf2abf0c": "日本",
  "ui_68c77e15": "北京",
  "ui_4a8f605b": "中欧",
  "ui_d055c399": "英国",
  "ui_fddc9a19": "美东",
  "ui_a8f7601a": "太平洋",
  "ui_89d579b5": "时钟设置",
  "ui_c2cecbff": "最多选择5个地区，自动采用当地夏令时。",
  "ui_5e5630c2": "保存时钟"
}), en: Object.freeze({
  "connectSalesHint": "Connect a store or import orders to see the trend",
  "noSalesData": "No sales data",
  "noInventoryData": "No inventory data",
  "noOrderData": "No order data",
  "workspaceDescription": "Products, procurement, inventory and fulfillment",
  "overview": "Overview",
  "developmentData": "DEVELOPMENT TEST DATA · Restart restores the fixed seed; external connectors are disabled.",
  "ui_discard_stale": "Discard this draft and reload the latest record",
  "ui_89f95619": " · 锁定 ",
  "ui_71888b58": " 个候选店铺。站点未知时需在采集页面验证；明确非美国站的店铺不进入同步选择。",
  "ui_7151673a": " 条",
  "ui_f0f1d4d8": " 条 · 20 条/页",
  "ui_6b64a80f": " 条记录通过校验",
  "ui_58083e72": " 项",
  "ui_814ac6e4": "Amazon · 美国站 · 平台只读缓存",
  "ui_ca287a11": "CLI 配置名称",
  "ui_f221b7f3": "CSV / TSV 内容",
  "ui_9f4529c1": "ERP 主导航",
  "ui_fbe08882": "ERP数据.csv",
  "ui_fefb4f68": "FBA 商品详情",
  "ui_54c011a3": "FBA 库存",
  "ui_52df6543": "FBA 库存明细",
  "ui_c84f07ea": "FBA 总库存",
  "ui_cf85834b": "FBA 本地备注",
  "ui_4f08a811": "FBA库存.csv",
  "ui_0be82160": "Node 可执行路径",
  "ui_3b64a01c": "SKU 库存详情",
  "ui_fc8e81b9": "ziniao-cli 路径",
  "ui_9259095f": "。利润不代表实际账单结算结果。",
  "ui_05615f1f": "一",
  "ui_fe4ec95f": "一级页面",
  "ui_0c616a24": "三",
  "ui_ef8fa5b2": "三级页面",
  "ui_5249fed6": "Previous",
  "ui_ff7f2051": "Next",
  "ui_e49dc52a": "下载导入模板",
  "ui_71724cdf": "不关联采购",
  "ui_70f4ef61": "Unsellable",
  "ui_56222d0d": "不指定仓位",
  "ui_3456593f": "不支持的物流导入类型",
  "ui_52155f2f": "Business calendar",
  "ui_b5f8bcfb": "业务管理",
  "ui_80a89cd2": "业务类型",
  "ui_39c63812": "买家留言",
  "ui_89609beb": "二",
  "ui_261984b3": "二级页面",
  "ui_9160a883": "五",
  "ui_9222951a": "Products",
  "ui_d44a25e4": "产品列表.csv",
  "ui_03c7f938": "Product name",
  "ui_a5630fde": "产品总数",
  "ui_39d69320": "产品数量",
  "ui_7b193cae": "产品档案",
  "ui_8d13b99e": "Product management",
  "ui_6b9cca83": "Product type",
  "ui_d9749f14": "Product details",
  "ui_15af4ef3": "Product pairing",
  "ui_6c5afbe8": "Today",
  "ui_e827c43d": "仓位",
  "ui_925f88dc": "仓位作业记录",
  "ui_d6f73dc2": "仓位列表",
  "ui_22923d20": "仓位名称",
  "ui_e8c1c436": "仓位库存",
  "ui_cf27c7d6": "Positions",
  "ui_81ec763b": "仓位类型",
  "ui_ff2c6910": "仓位编码",
  "ui_5915554c": "Position details",
  "ui_b4ac7b85": "仓储费",
  "ui_2a415c23": "Warehouse",
  "ui_0298445c": "Warehouses",
  "ui_7030dee6": "仓库列表.csv",
  "ui_667ecd6e": "仓库名称",
  "ui_2249da0d": "仓库库存详情",
  "ui_ec666492": "仓库数量",
  "ui_c75a78c3": "Warehouse details",
  "ui_8129b676": "Warehouse ledger",
  "ui_dee6bb8a": "仓库状态",
  "ui_f6b09ae0": "仓库管理",
  "ui_213e4af4": "仓库管理入口",
  "ui_825e292a": "仓库编码",
  "ui_4f00625d": "仓库负责人",
  "ui_8869e219": "付款时间",
  "ui_9bbdca22": "付款状态",
  "ui_ec4771ac": "付款记录",
  "ui_00b9f219": "付款金额",
  "ui_fc4d6029": "代码",
  "ui_d006ef89": "代码已存在",
  "ui_fd2f2465": "位置层级",
  "ui_54a88804": "低库存提醒",
  "ui_a298d59e": "作业 SKU",
  "ui_5fe9a537": "作业仓位",
  "ui_a604d669": "作业仓库",
  "ui_42c4fc62": "作业数量",
  "ui_1ec1bc64": "作业记录",
  "ui_3bb7b8ce": "使用模板的英文列名。按 ID 或代码更新已有资料；全部记录通过校验后一次保存，最多 1000 条。渠道 carrierId 填写已存在物流商的 ID（可在物流商导出中查看）。",
  "ui_a9c0e270": "例如颜色、容量、规格组合",
  "ui_f9749f04": "Supplier",
  "ui_fb24bb12": "供应商仓库",
  "ui_e935a42c": "供应商代码",
  "ui_fe0b9f13": "供应商列表",
  "ui_8281ca61": "供应商列表.csv",
  "ui_962c6ac1": "Supplier name",
  "ui_9af48167": "供应商总数",
  "ui_52d2b395": "供应商状态",
  "ui_46ae243b": "Suppliers",
  "ui_9520b1b9": "Supplier details",
  "ui_7c279aa3": "供应商采购记录",
  "ui_ad5b82b0": "Save",
  "ui_56586d26": "保存 FBA 本地资料",
  "ui_9b95e293": "保存中…",
  "ui_9ad3941c": "Save product",
  "ui_e020b8fc": "保存仓位",
  "ui_9608a77e": "保存仓库",
  "ui_9e279cc9": "保存付款记录",
  "ui_5432077b": "Save supplier",
  "ui_1e39467d": "Save brand",
  "ui_7ea6e6bb": "保存在途记录",
  "ui_72890edc": "保存备注与标记",
  "ui_4dbaccdd": "保存库存快照",
  "ui_379896dc": "保存待提交单据",
  "ui_82b73a1c": "保存本地订单费用",
  "ui_c586e80b": "保存测算方案",
  "ui_416bb95f": "保存资料",
  "ui_0cf0fcd5": "保存连接设置",
  "ui_ae666f1a": "保存配对",
  "ui_9d6aa587": "Save purchase order",
  "ui_9ca6bb9a": "保存预警设置",
  "ui_18411489": "Disabled",
  "ui_e0a01331": "停用产品",
  "ui_dfbddf60": "停用供应商",
  "ui_9e53792d": "停用或锁定原因",
  "ui_7e010089": "允许的 SKU、批次混放及商品范围",
  "ui_9ac90809": "入库",
  "ui_ced96aac": "入库中",
  "ui_06fad1d4": "Inbound orders",
  "ui_08774909": "入库单详情",
  "ui_5df277db": "入库时间",
  "ui_05eb990b": "Global search",
  "ui_5e6558ad": "All",
  "ui_b7b3092b": "全部币种",
  "ui_4292c180": "全部状态",
  "ui_e8562c78": "六",
  "ui_1fc5f034": "共 ",
  "ui_fe62306b": "关联业务",
  "ui_c54bc9a1": "关联中的物流商或渠道需要先解除关联，才能删除。",
  "ui_c87013fa": "关联产品",
  "ui_2e8c75a1": "关联单据",
  "ui_66fb4454": "关联平台商品",
  "ui_5f7d0059": "关联物流渠道",
  "ui_64a8f7b9": "关联采购单",
  "ui_39b523bd": "Close",
  "ui_d0596657": "关闭提示",
  "ui_bf8d5cdc": "其他费用",
  "ui_4572cfec": "净利润",
  "ui_47df8c5c": "净利率 / ROI",
  "ui_3c878410": "Stock operations",
  "ui_e6350f17": "出入库工作台三级菜单",
  "ui_3225c61a": "出库",
  "ui_402a0b5d": "Outbound orders",
  "ui_9970b42c": "出库单详情",
  "ui_caf6d5a6": "分类",
  "ui_e4560cda": "列表",
  "ui_a7a2224e": "创建仓库",
  "ui_1916f14e": "创建关联入库单",
  "ui_512fc902": "创建时间",
  "ui_e561572a": "创建第一个产品",
  "ui_5a787780": "创建第一个仓库",
  "ui_0b5eb3b1": "创建第一个供应商",
  "ui_33ca3f65": "创建第一个入库单",
  "ui_27e3ce2c": "创建第一个出库单",
  "ui_8b854a3f": "创建第一个品牌",
  "ui_b0da820c": "创建第一个收货单",
  "ui_dda7da70": "创建第一个盘点单",
  "ui_729e03a9": "创建第一个采购单",
  "ui_ec647f97": "创建采购单",
  "ui_ea8d5381": "Delete",
  "ui_62205c4b": "到货登记",
  "ui_34d5abfe": "到货登记只记录实收数量。库存由本地仓库入库单确认后增加。",
  "ui_917567d7": "到货记录",
  "ui_3aa57c75": "到货量",
  "ui_c6d4f318": "Refresh",
  "ui_f88b97df": "勾选筛选结果",
  "ui_8d7bf85c": "包装宽度 cm",
  "ui_1ad22505": "Package dimensions",
  "ui_c06e561f": "Package width (cm)",
  "ui_c2dae24d": "Package length (cm)",
  "ui_c01e5afe": "Package height (cm)",
  "ui_39e9adb3": "包装毛重 kg",
  "ui_73b63aa6": "包装长度 cm",
  "ui_76bc13ff": "包装高度 cm",
  "ui_187da88c": "单件金额",
  "ui_43b5b5c5": "单价",
  "ui_f9b86747": "单位",
  "ui_db7307bc": "单品净重",
  "ui_3978cd95": "Net weight (kg)",
  "ui_e57798d9": "Product dimensions",
  "ui_684d9d43": "Product width (cm)",
  "ui_25131f31": "Product length (cm)",
  "ui_b768440a": "Product height (cm)",
  "ui_63bf757f": "单品毛重",
  "ui_0dbc6f38": "Gross weight (kg)",
  "ui_abb7a8f7": "单据号",
  "ui_429c2cfd": "单据备注",
  "ui_8d400e24": "单据库存流水",
  "ui_ae5411c8": "单据类型",
  "ui_78df6783": "单据详情",
  "ui_5a0e0ca8": "占用状态",
  "ui_f2e89ab2": "原生插件 · 本地持久化",
  "ui_7cde3f33": "发货时间",
  "ui_5eafcb1f": "发货类型",
  "ui_949856b3": "取消",
  "ui_f0be9bec": "变更前",
  "ui_b3b4c9e5": "变更后",
  "ui_145d303c": "变更数量",
  "ui_32062d2d": "Read-only sync",
  "ui_96a2ea8d": "可售量",
  "ui_1bae2586": "可用 ",
  "ui_c84f1981": "可用库存",
  "ui_c76115b7": "可用量",
  "ui_a4b8255d": "可直接填写真实美国站店铺 ID，无需先连接 CLI",
  "ui_5d812cfc": "合计金额",
  "ui_97a430e7": "同步店铺",
  "ui_2bf2d833": "同步开始日期",
  "ui_c7f566a3": "同步或导入 FBA 库存",
  "ui_bab63254": "同步或导入销售订单",
  "ui_f3cf0120": "Resource",
  "ui_7bf5c8c0": "同步时间",
  "ui_360c4eaf": "Sync status",
  "ui_78937f3c": "同步结束日期",
  "ui_f4dd0b94": "同步缓存状态",
  "ui_3967cc72": "同步错误",
  "ui_40dd92f8": "名称",
  "ui_d22852f6": "名称和代码不能为空",
  "ui_1495a3c2": "Enabled",
  "ui_d36c6941": "启用供应商",
  "ui_84f7b2af": "启用品牌",
  "ui_104bc8eb": "品名 / SKU",
  "ui_89f4b900": "Brand",
  "ui_4b5455ac": "品牌产品",
  "ui_ad53d013": "品牌关联产品",
  "ui_b681b967": "Brands",
  "ui_4957f805": "品牌列表.csv",
  "ui_26c4ea85": "品牌名称",
  "ui_68c9ba43": "品牌总数",
  "ui_bd47b32a": "Brand owner",
  "ui_db1aab39": "Brand status",
  "ui_446a1275": "Brand details",
  "ui_89820c56": "品牌说明",
  "ui_34fb0e72": "售价",
  "ui_c298c2cd": "售价、收入、折扣使用售价币种；所有固定成本使用成本币种。平台百分比按折扣后的收入计算。",
  "ui_eda8888c": "售价币种",
  "ui_426380f1": "售后成本",
  "ui_6edb7c68": "商品",
  "ui_293463a8": "商品 / SKU",
  "ui_c4bbf48c": "商品信息",
  "ui_4878549d": "商品名称",
  "ui_ccb5778c": "商品成本",
  "ui_75e7ab66": "Product ranking",
  "ui_5e53c03a": "四",
  "ui_35e0aa04": "固定费用",
  "ui_09c22eba": "国家",
  "ui_92e52bbb": "For sale",
  "ui_46033c4f": "在售产品",
  "ui_44320dee": "在库总量",
  "ui_7c62ffe1": "在库数量",
  "ui_5e0e5db9": "在途",
  "ui_5f0f75b4": "在途 SKU",
  "ui_dc5bb12c": "在途数量",
  "ui_bc813929": "In-transit inventory",
  "ui_f0ff549f": "在途明细.csv",
  "ui_edf39194": "在途状态",
  "ui_fac2435a": "在途记录",
  "ui_874bddc2": "在途量",
  "ui_e0e9703d": "地址",
  "ui_485a1107": "型号",
  "ui_e59605a9": "城市",
  "ui_be1ed720": "处理中…",
  "ui_2834e28a": "备注",
  "ui_ff3924f3": "Notes and flags",
  "ui_b4c81a95": "复核暂存位",
  "ui_a83aa2a2": "Variant product",
  "ui_94873be1": "头程费用",
  "ui_d32be6f0": "存储位",
  "ui_3af23a3c": "存放规则",
  "ui_4e6ee337": "安全库存",
  "ui_b3c0dfbe": "安全库存数量",
  "ui_0ac5061f": "安全库存设置",
  "ui_1a77d657": "官方 CLI 入口路径",
  "ui_72ffc64c": "实体仓本地记录",
  "ui_590603da": "实盘数量",
  "ui_a09776cb": "实际销售额趋势",
  "ui_b4900b0f": "实际销量排行",
  "ui_b84c6ee8": "宽",
  "ui_d1330b7a": "导入",
  "ui_4fef524a": "导入 CSV / TSV",
  "ui_d3f6c017": "导入 CSV / TSV 文件",
  "ui_c9c71ade": "导入与同步使用相同字段校验，店铺由上方选择。商品报表含 sku、asin、name；订单含 amazon-order-id、purchase-date、sku、quantity，可选 order-total (USD)；FBA 含 sku、asin、available、reserved、inbound。",
  "ui_e7401f2e": "导入平台 CSV 或 TSV",
  "ui_cd8a2430": "导入店铺 ID",
  "ui_df3477b4": "导入文件超过 2 MB",
  "ui_8c00a09a": "导入模板",
  "ui_34321453": "导出",
  "ui_d9e9ec13": "Export CSV",
  "ui_eced0750": "导出当前结果",
  "ui_8a93968d": "小计",
  "ui_5e93a707": "尚未同步平台数据",
  "ui_d361d086": "层级",
  "ui_cb9c7455": "展开出入库单据",
  "ui_c974dcea": "展开导航",
  "ui_531320d2": "属性",
  "ui_56719a51": "履约费",
  "ui_fa0cf0fc": "州 / 城市",
  "ui_b6be6c2b": "已付款",
  "ui_d84d2b1c": "Voided",
  "ui_d0fcf500": "已保存",
  "ui_7168458c": "Saved locally",
  "ui_4adb7a1b": "已保存测算方案",
  "ui_ccaf5e4a": "已保存配对",
  "ui_bee374d1": "已删除",
  "ui_5a2fa085": "已到货量",
  "ui_04810193": "已到达",
  "ui_7ef72385": "已占用",
  "ui_685dd3bc": "已发现 ",
  "ui_7d1f48b1": "已发货",
  "ui_00206a11": "Completed",
  "ui_d5888424": "已完整导入，所有记录一次保存",
  "ui_3d6e75e4": "已有平台缓存",
  "ui_326d1e9c": "已满",
  "ui_d2a71ccf": "已用容量",
  "ui_ef39519a": "已载入方案；修改输入后请重新测算",
  "ui_b673405c": "已选 ",
  "ui_69faa163": "Paired",
  "ui_c63fb837": "已配对产品",
  "ui_0a98e8c9": "已配对平台商品",
  "ui_fedca253": "Currency",
  "ui_da60df17": "平台 SKU",
  "ui_7253f158": "平台产品配对",
  "ui_bb72aeaa": "平台单号",
  "ui_5ba33666": "Platform fulfilled",
  "ui_4b794948": "平台只读订单",
  "ui_90d9c683": "平台商品",
  "ui_58a5c5be": "平台商品标识",
  "ui_d3acdfe3": "平台固定费用",
  "ui_1f82a1cc": "平台已提供费用",
  "ui_89b4913f": "平台标识",
  "ui_3af95747": "平台订单字段只读。以下本地费用按订单币种维护，保存后不被平台同步覆盖。没有费用时不估造利润。",
  "ui_80c3a5fd": "平台费率 %",
  "ui_b9c87d2f": "平台费用",
  "ui_c20b26fd": "库位",
  "ui_eb11b388": "库区",
  "ui_c65ec01f": "库存 SKU",
  "ui_1577c45c": "库存仓库",
  "ui_e28e8e41": "Inventory distribution",
  "ui_b00d27a0": "库存总量",
  "ui_f63e8044": "库存批次数",
  "ui_61a0ed72": "Inventory details",
  "ui_da9053ec": "库存明细.csv",
  "ui_a2126e84": "Inventory overview",
  "ui_cade2c0b": "Inventory ledger",
  "ui_6bac5369": "库存流水.csv",
  "ui_768f57dd": "库存记录使用实体仓提供的数量维护。此页面不提供仓位和出入库单功能；FBA 库存来自平台只读同步。",
  "ui_a80fab44": "Inventory alerts",
  "ui_333d1d84": "Store",
  "ui_a01d1c18": "店铺 / 平台",
  "ui_63b1678d": "店铺 / 数据",
  "ui_3a2a5f25": "In development",
  "ui_5d62764c": "Start date",
  "ui_d5636432": "开户银行",
  "ui_f16297c7": "异常",
  "ui_889ae13e": "异常位",
  "ui_8a8c3b5b": "当前业务页面",
  "ui_8d86d160": "当前仓库库存",
  "ui_2ef9c7b6": "当前库存",
  "ui_e0c0c916": "当前筛选范围",
  "ui_1cdbbc8c": "Pending order",
  "ui_bf9628d5": "Awaiting delivery",
  "ui_b44563ee": "待到货量",
  "ui_9fdb4eec": "待发货",
  "ui_cedd2be9": "待发运",
  "ui_72a26acd": "待处理单据",
  "ui_e5b2c6fc": "Draft",
  "ui_684fe971": "快照总量",
  "ui_b4bd8ec5": "快照锁定量",
  "ui_4f071cc9": "总库存",
  "ui_b008e60f": "总量",
  "ui_cf74ef1f": "成本币种",
  "ui_301f85a9": "所属仓库",
  "ui_1f786fa2": "Manual sync and import",
  "ui_51f9c449": "手动输入运费",
  "ui_4e84d49d": "手动运费（留空使用渠道）",
  "ui_7ea37091": "打开的页面",
  "ui_8fe4bc4f": "批次",
  "ui_d8099144": "批量产品状态",
  "ui_f7534abd": "Update selected statuses",
  "ui_472f0f6c": "Update selected owners",
  "ui_29d93553": "批量负责人",
  "ui_2fb62d4c": "折扣",
  "ui_aa7080c6": "拣货位",
  "ui_36f57ed4": "接口状态",
  "ui_6e59511d": "接收中",
  "ui_0eb8572b": "搜索产品 / SKU / 采购单 / 页面",
  "ui_aafa57f9": "搜索名称 / 代码 / 目的国",
  "ui_c20a8440": "Search list",
  "ui_10e805ae": "搜索物流名称或代码",
  "ui_7ba3e311": "搜索编号、名称或 SKU",
  "ui_cff864bd": "撤销未保存修改",
  "ui_12068c8c": "操作",
  "ui_96a3bb02": "操作人",
  "ui_87aed705": "操作失败，请重试",
  "ui_428b413a": "支付方式",
  "ui_c85a971f": "收入合计",
  "ui_49e96b3a": "Shipping information",
  "ui_4ddfa1f0": "收货人",
  "ui_bce82fad": "Goods receipts",
  "ui_8780b3bc": "收货单详情",
  "ui_d6ee1e17": "收货暂存位",
  "ui_41a94f89": "收货登记",
  "ui_fd05552c": "收货确认登记到货信息，不增加在库。",
  "ui_8d3282e4": "数据同步完成",
  "ui_55e5c049": "数据类型",
  "ui_c3224160": "数量",
  "ui_3edeb1ce": "文件超过 5 MB",
  "ui_1b65c3f7": "New product",
  "ui_afde4aa7": "新增仓位",
  "ui_55f6ecf9": "新增仓库",
  "ui_9416e136": "New supplier",
  "ui_7a606b52": "新增入库单",
  "ui_2578c137": "新增出库单",
  "ui_84468dbe": "New brand",
  "ui_ce1fa0f4": "New variant product",
  "ui_da6db1d7": "新增收货单",
  "ui_3ccad027": "新增盘点单",
  "ui_a0a23aa9": "新增配对",
  "ui_6233ecbe": "新建方案",
  "ui_9cb6f84e": "New purchase order",
  "ui_ebcb9936": "方案已删除",
  "ui_609a9a60": "日",
  "ui_9f044de9": "日历月份",
  "ui_b8b60087": "时间",
  "ui_c9175228": "Date range",
  "ui_ffc67249": "明细 / 编辑",
  "ui_661146e2": "显示平台提供的物流状态。插件不会通过此页面向亚马逊回传或确认发货。",
  "ui_b85328d9": "Standard product",
  "ui_1e2f6e63": "暂无保存方案",
  "ui_7d5b8139": "暂无关联渠道",
  "ui_18a08949": "No data",
  "ui_4cfc9a4e": "暂无测算结果",
  "ui_89703b00": "暂无物流商，请添加或导入",
  "ui_851d0877": "暂无物流渠道，请添加或导入",
  "ui_4be13f3b": "更新时间",
  "ui_26180e18": "更新采购状态",
  "ui_6080f379": "最低计费重量 kg",
  "ui_46e11da8": "最后同步",
  "ui_aa19c3b8": "最后成功时间",
  "ui_5b566f64": "最大容量",
  "ui_08f07985": "最大容量 (件)",
  "ui_fffec5a7": "最近出入库单据",
  "ui_0374d399": "最近单据",
  "ui_028d7824": "最近同步进度",
  "ui_9bf787ac": "最近完成时间",
  "ui_7da5cef3": "有表单草稿",
  "ui_c11ffb7e": "未找到 FBA 商品缓存",
  "ui_88f5f2ff": "未找到仓位",
  "ui_5ed5c6fe": "未找到供应商",
  "ui_6bab8d8a": "未找到此店铺的订单缓存",
  "ui_73c9ca58": "未找到此范围的仓库",
  "ui_50b38422": "未找到该产品",
  "ui_06eece59": "未找到该单据",
  "ui_1243ace7": "未找到该品牌",
  "ui_80062032": "未找到配对记录",
  "ui_32d02f3a": "未找到采购单",
  "ui_3cd656f5": "未设置",
  "ui_527170d4": "未选渠道时使用材积系数 5000、0.5 kg 进位，运费需要手动填写。",
  "ui_ca036f06": "未通过",
  "ui_be43a40b": "Unpaired",
  "ui_530a4f9a": "未配置",
  "ui_7fc8bc21": "Local",
  "ui_65ce6e4c": "本地 SKU",
  "ui_dc2ec517": "本地 SKU 库存",
  "ui_adfcd162": "本地产品档案",
  "ui_6da7e2ff": "Local warehouses",
  "ui_e0019357": "本地供应商资料",
  "ui_2f4fbf00": "本地单位成本 (USD)",
  "ui_fd113d4e": "本地备注",
  "ui_f019d173": "本地数据版本",
  "ui_e9a1bdb4": "本地渠道费率",
  "ui_6af3679e": "本地维护物流资料与费率",
  "ui_bd7b839b": "本地费用合计",
  "ui_59fef234": "本地费用后金额",
  "ui_57c001b6": "本次付款金额",
  "ui_60b41ffe": "本次到货数量",
  "ui_ad9423a3": "材积系数",
  "ui_f9c19f22": "材积系数和重量进位必须大于零，其余费率不能为负数",
  "ui_fb1bd617": "材积重",
  "ui_f03cb5e5": "材质",
  "ui_13277ed7": "条码",
  "ui_598e7169": "条码 / 二维码",
  "ui_0a265550": "来源",
  "ui_54a6db87": "查看 SKU 库存",
  "ui_e021d1f7": "查看三级单据列表 →",
  "ui_efc392a4": "查看仓库库存",
  "ui_62b1d86e": "查看库存明细",
  "ui_1d46d8f7": "查看配对",
  "ui_fa90d80d": "校验并导入",
  "ui_adb6ff2e": "校验并预览",
  "ui_2b3c0504": "核对当前 CLI 配置，不自动切换账号",
  "ui_2a0930d8": "检查 CLI / 授权 / Bridge",
  "ui_a8871ba1": "检查项目",
  "ui_820cd159": "模式",
  "ui_8c18508a": "Processing…",
  "ui_a467a567": "正在读取…",
  "ui_1655665b": "每 15 分钟",
  "ui_0fe55790": "每 30 分钟",
  "ui_3ec2736b": "每 60 分钟",
  "ui_36532ae0": "每 kg 费率",
  "ui_05aad0c5": "汇率（CNY / USD）",
  "ui_f89dd1f2": "没有匹配结果",
  "ui_61c75ac5": "没有符合筛选条件的记录",
  "ui_f7d99c38": "流水记录由已确认单据生成，保留变更前、变更量与变更后数量。",
  "ui_cfbf9e2a": "测算名称",
  "ui_32571191": "测算已完成，费率来自手动维护",
  "ui_f50ed476": "测算方案",
  "ui_e3a68a01": "测算方案已保存",
  "ui_ffebe400": "测算结果",
  "ui_7f28593b": "测算输入",
  "ui_f6a0d560": "Overseas",
  "ui_065356d0": "海外 SKU 库存",
  "ui_f1d51ac9": "海外仓",
  "ui_ab6cf85e": "海外仓不提供仓位管理",
  "ui_7808502d": "海外仓不提供出入库功能",
  "ui_0cba99ae": "Overseas warehouses",
  "ui_defd11e8": "海外实体仓",
  "ui_62a0410c": "海外实体仓库存记录",
  "ui_875a99f6": "添加产品行",
  "ui_b2c20985": "Add supplier",
  "ui_cc0bc15e": "添加物流商",
  "ui_cf2c0a95": "添加物流渠道",
  "ui_36828781": "渠道名称",
  "ui_351ddc64": "渠道币种仅支持 CNY / USD",
  "ui_6d8feaf9": "Channel details",
  "ui_e2e70cf9": "Source data",
  "ui_e733a35f": "Logistics",
  "ui_7b42d6eb": "物流单号",
  "ui_0fcc695b": "物流商",
  "ui_b65bb124": "物流商列表",
  "ui_3f51bad6": "物流商名称",
  "ui_39bd62f0": "物流商总数",
  "ui_f7610718": "Carriers",
  "ui_c7af0152": "物流商编辑",
  "ui_acf984e6": "Carrier details",
  "ui_098fff3c": "物流商资料",
  "ui_1ecb47b4": "物流导入",
  "ui_cadbd51a": "Shipping channels",
  "ui_cc0c2b54": "物流渠道 →",
  "ui_75a9f3cd": "物流渠道列表",
  "ui_c8ea9339": "物流渠道总数",
  "ui_8f87e52f": "物流渠道编辑",
  "ui_ca6af5d9": "物流渠道资料",
  "ui_be8500fe": "Shipping status",
  "ui_ae49e298": "Status",
  "ui_871eacaa": "状态仅支持启用或停用",
  "ui_d1cfcdea": "状态已更新",
  "ui_c5fea0b4": "现结",
  "ui_6a016277": "电话",
  "ui_007ad955": "留空使用宿主运行环境",
  "ui_f4e8c2ac": "登记人",
  "ui_1c1f7be4": "登记付款",
  "ui_9fe520b7": "登记到货",
  "ui_0d3f6522": "登记在途",
  "ui_1cfc4ca4": "登记时间",
  "ui_f15d6cbd": "Stocktakes",
  "ui_53ae0bcc": "盘点单详情",
  "ui_b9d7fcdd": "盘点调整",
  "ui_2d142825": "目的仓库",
  "ui_9b5da2d6": "目的国",
  "ui_d66dbac6": "确认入库单",
  "ui_a9650573": "确认出库单",
  "ui_2f530b5b": "确认删除",
  "ui_48c7f94b": "确认删除此记录？",
  "ui_2568e12e": "确认删除物流资料",
  "ui_a23889fd": "确认到货登记",
  "ui_849169d4": "确认单据会同时更新库存与库存流水。重复确认不会重复记账。",
  "ui_a9263187": "确认后按实盘数量生成差异流水。",
  "ui_f89b6a04": "确认导入",
  "ui_7e5ebf53": "确认收货单",
  "ui_24632c1d": "确认时间",
  "ui_71eac463": "确认盘点单",
  "ui_1afb50da": "移除",
  "ui_c3265378": "税费",
  "ui_95eba18d": "空闲",
  "ui_49eb8357": "站点",
  "ui_2f2fb6fd": "站点待验证",
  "ui_8e69813a": "筛选物流状态",
  "ui_62a9b93b": "管理状态",
  "ui_26640f43": "类型",
  "ui_8dc5ce21": "粘贴带表头的真实平台导出数据",
  "ui_32791e97": "级别",
  "ui_7c823a69": "Bundle product",
  "ui_476d405b": "End date",
  "ui_5ea7759a": "结果",
  "ui_151d6530": "结算描述",
  "ui_03eaec17": "结算方式",
  "ui_3880bf48": "维护库存快照",
  "ui_f16dda77": "缓存条数",
  "ui_607348a8": "Edit",
  "ui_7e12f873": "编辑供应商",
  "ui_a5db4a27": "编辑记录",
  "ui_e94502a7": "编辑资料",
  "ui_35c76f7f": "编辑采购单",
  "ui_4df44367": "美国站",
  "ui_fcb21f9d": "美国站平台商品为只读缓存。本地 SKU 配对按店铺和平台商品标识分别保存。",
  "ui_fe92c456": "联系人",
  "ui_0ae7ea8e": "联系电话",
  "ui_1e614294": "Automatic sync",
  "ui_831401d9": "Seller fulfilled",
  "ui_0341a526": "Custom range",
  "ui_8191e7b4": "营销成本",
  "ui_323681c9": "营销费用",
  "ui_6f67eda7": "Replenishment alerts",
  "ui_058f10ea": "覆盖范围",
  "ui_1110c49a": "规格属性",
  "ui_c26e4d36": "规模",
  "ui_8ca4f2ac": "解除配对",
  "ui_c695f2a0": "计算费用",
  "ui_b1992126": "计费重",
  "ui_cad3c7c9": "计费重＝包装毛重、材积重、最低计费重的最大值，向上按重量进位。请填写你实际维护的费率。",
  "ui_18b9e550": "Orders",
  "ui_17fcc0c9": "订单商品明细",
  "ui_19de96a9": "订单开始日期",
  "ui_e6db889f": "订单标记",
  "ui_ebe60ae9": "订单状态",
  "ui_d2fdf37e": "订单结束日期",
  "ui_290a67c5": "Order details",
  "ui_fe4c93d9": "Order costs",
  "ui_10884c8a": "订单金额",
  "ui_bf4d7f7a": "订购时间",
  "ui_fdb2ae81": "记录不存在或已删除",
  "ui_78269554": "Details",
  "ui_12c67c81": "详情 / 确认",
  "ui_886a44c2": "详情 / 编辑",
  "ui_d2d9f1d7": "说明",
  "ui_58c2ed94": "请先测算当前输入",
  "ui_bbc9b905": "请填写完整计费规则和费率",
  "ui_6fa05a29": "请填写测算名称",
  "ui_0bb6d50c": "Select",
  "ui_25dbed83": "请选择 CSV / TSV 文件或粘贴内容",
  "ui_a650e99d": "请选择 SKU",
  "ui_b6b792ba": "请选择仓库",
  "ui_52164c0a": "请选择已存在的物流商",
  "ui_022b81f6": "请选择平台商品",
  "ui_dee80e21": "请选择店铺",
  "ui_a45010d4": "请选择物流商",
  "ui_735801d5": "请选择美国站店铺",
  "ui_18a03b73": "请选择采购单",
  "ui_93d4b02a": "请选择，或手动填写运费",
  "ui_b5d105de": "读取已授权店铺",
  "ui_0f928208": "读取最新版本后重试",
  "ui_9c71d6b7": "Owner",
  "ui_350342b3": "负责人姓名",
  "ui_5a2b7c8f": "账户名称",
  "ui_aceacc50": "货架",
  "ui_5db02d49": "费率",
  "ui_5724a38f": "费率币种",
  "ui_5b23016f": "费用合计",
  "ui_3666f678": "费用明细",
  "ui_7adb2889": "费用来源",
  "ui_d99f496e": "Cost estimation",
  "ui_8912b8fb": "费用项目",
  "ui_5e5f414f": "跟进人",
  "title": "Cross-border ERP",
  "ui_ef6014b7": "载入",
  "ui_bf19e302": "运费",
  "ui_2c87793b": "运费收入",
  "ui_66457708": "运输方式",
  "ui_a27dfb2b": "运输方式和目的国不能为空",
  "ui_733d9282": "运输类型",
  "ui_4393978c": "Past 7 days",
  "ui_874bfab9": "Past 30 days",
  "ui_4f864d63": "返回 FBA 库存",
  "ui_792ba0ec": "返回产品列表",
  "ui_0df6b57c": "返回仓位列表",
  "ui_fca03862": "返回仓库列表",
  "ui_ec5d8015": "返回供应商列表",
  "ui_90892402": "返回出入库工作台",
  "ui_606da8e8": "Back to list",
  "ui_b1edf97f": "返回单据列表",
  "ui_40701e6d": "返回品牌列表",
  "ui_10b017ba": "返回配对列表",
  "ui_80dedbb1": "返回采购单列表",
  "ui_d2d10414": "返回销售订单",
  "ui_1f7815c6": "进入费用测算",
  "ui_96f30cc1": "Connection and sync",
  "ui_1fc54d83": "连接可用",
  "ui_79fac56f": "连接或导入平台商品",
  "ui_1612f712": "连接或导入美国站订单",
  "ui_9ee139e9": "连接未就绪",
  "ui_c33dbd74": "连接检查结果",
  "ui_43c08728": "Connection settings",
  "ui_50c3ae03": "连接设置已保存",
  "ui_534a831f": "选择物流导入文件",
  "ui_ac44aad6": "选择状态",
  "ui_451858fe": "通过",
  "ui_a4d62ab7": "通过官方 ziniao-cli → ZClaw → 已授权美国站店铺页面读取数据。凭据由官方 CLI 管理，不写入插件或浏览器。",
  "ui_9f299a40": "邮箱",
  "ui_4622c225": "邮编",
  "ui_64c89533": "配对",
  "ui_c1a1e5a8": "配对档案",
  "ui_a02f35fa": "配对状态",
  "ui_cc07a43e": "配对详情",
  "ui_98d6fe4d": "配对负责人",
  "ui_f260c793": "配送模式",
  "ui_116bb22a": "配送费用",
  "ui_9a78ef51": "Purchasing",
  "ui_e111d439": "采购产品",
  "ui_0c3e78a9": "采购产品明细",
  "ui_f6ab066f": "采购仓库",
  "ui_300ffa4c": "Purchase orders",
  "ui_e28d4722": "采购单 →",
  "ui_c8e92196": "采购单.csv",
  "ui_e8335d8b": "采购单列表",
  "ui_63a83161": "采购单号",
  "ui_d527de3f": "采购单总数",
  "ui_ee3d1941": "Purchase details",
  "ui_350e6f2b": "采购员",
  "ui_3ba4d83e": "采购备注",
  "ui_6ff97b07": "采购币种",
  "ui_1ef1d286": "Purchase tasks",
  "ui_0efaaa79": "采购总额",
  "ui_ed9a2a1b": "采购总额 ",
  "ui_bb0e15ed": "采购成本",
  "ui_b7a21011": "采购明细",
  "ui_5c1df82c": "采购状态",
  "ui_1dd6e392": "采购记录",
  "ui_c9af52ba": "采购量",
  "ui_62a38ea7": "采购金额",
  "ui_f7b4a042": "Reset",
  "ui_c1eb07a1": "重量进位 kg",
  "ui_f561c975": "金额按单件填写；1 USD 对应多少 CNY。费率由你维护，不是官方实时报价。",
  "ui_3d65d9e4": "银行账号",
  "ui_4fc43961": "销售按店铺、日期、币种和已配对产品负责人统计；仓库筛选作用于库存、采购待办和物流。数据缺失时显示“暂无数据”。",
  "ui_88caa692": "销售数量",
  "ui_4fe4a932": "Sales orders",
  "ui_294ca68c": "销售订单 →",
  "ui_8f5fb32c": "销售订单.csv",
  "ui_71a1b1f5": "销售订单列表",
  "ui_321ee245": "Sales trend",
  "ui_cdf70d1a": "销售额",
  "ui_1d7675e1": "销售额 (USD)",
  "ui_03e0d7a2": "Locked",
  "ui_48565aa1": "锁定库存",
  "ui_870edd97": "锁定量",
  "ui_ca76613d": "错误信息",
  "ui_f921bcce": "长",
  "ui_943a13ea": "页面未找到",
  "ui_04836272": "预警 SKU",
  "ui_2d65ac25": "预警仓库",
  "ui_6e1aa797": "预警设置",
  "ui_7e0b048f": "预计到货",
  "ui_80c0c9d3": "预计到货日期",
  "ui_f50706e4": "预计到达",
  "ui_388f0418": "首次采集需要完成紫鸟应用授权并登录美国站。采集失败或分页未完成时保留上次成功缓存；本地产品、采购和备注不被同步覆盖。",
  "ui_db76bc54": "Home",
  "ui_3fe5a8b7": "首页物流状态",
  "ui_cc9cd472": "首页补货提醒",
  "ui_5c1f32a7": "高",
  "ui_db4635e0": "默认店铺 ID (逗号分隔)",
  "ui_d2d697d6": "（停用）",
  "ui_7b26f37f": "打样中",
  "ui_4c18c810": "普货",
  "ui_2addc92d": "单品包装",
  "ui_b1fd6cc6": "请先生成并检查规格组合",
  "ui_6ff6a85e": "规格SKU不能重复",
  "ui_53181165": "打印条码",
  "ui_15a81b92": "基础信息",
  "ui_3a116815": "个",
  "ui_7c002555": "件",
  "ui_82839948": "套",
  "ui_702dff99": "箱",
  "ui_351a4e57": "库存属性",
  "ui_5faa30fb": "开发状态",
  "ui_2feb54ed": "产品标签",
  "ui_42f1a31c": "多个标签用逗号分隔",
  "ui_ed9f065b": "产品条码",
  "ui_f0448c17": "产品图片",
  "ui_611b294d": "主图在产品列表展示。支持PNG/JPEG/WebP，每张不超过500KB，最多4张。",
  "ui_235c2ece": "删除第",
  "ui_4f6f26f2": "张图片",
  "ui_57135273": "设为主图",
  "ui_4be1eda8": "上传产品图片",
  "ui_10123535": "图片需为PNG/JPEG/WebP且每张不超过500KB",
  "ui_19794731": "最多4张图片",
  "ui_ddc0de2f": "图片读取失败",
  "ui_b21dd88d": "采购与供应商",
  "ui_abda3d7f": "采购交期 (天)",
  "ui_05117951": "供应商报价",
  "ui_be3d306a": "1688采购链接",
  "ui_e4bb833a": "包装与物流",
  "ui_f16f21a2": "包装类型",
  "ui_9d4c6865": "套装包装",
  "ui_45336d36": "无包装",
  "ui_dc4ce9d8": "单箱数量",
  "ui_07360ec0": "外箱尺寸",
  "ui_1f7496fe": "外箱重量 (kg)",
  "ui_84a7e06f": "默认头程费用",
  "ui_07aa0ebd": "创建日期",
  "ui_94b55f1e": "产品备注",
  "ui_97615e69": "填写属性名与逗号分隔的取值，生成全部组合；保存时一次提交所有SKU。",
  "ui_b979c3f7": "例如红色,蓝色",
  "ui_0aa8530f": "移除属性",
  "ui_b8f74fa7": "添加规格属性",
  "ui_2df06be4": "生成规格组合",
  "ui_9a9307db": "规格组合",
  "ui_9dc36a4f": "属性组合",
  "ui_ede93153": "规格信息",
  "ui_2b200a85": "产品状态",
  "ui_5941edc0": "采购交期",
  "ui_9f1c4430": "操作未保存，请查看错误并保留当前输入",
  "ui_dd769c77": "按 SKU",
  "ui_6ab9b709": "按 SPU",
  "ui_0763f1d6": "分类筛选",
  "ui_a1054434": "全部分类",
  "ui_ac3d18bc": "属性筛选",
  "ui_e767dd96": "全部属性",
  "ui_8abf18c1": "品牌筛选",
  "ui_570c07a3": "全部品牌",
  "ui_8d5aad56": "产品状态筛选",
  "ui_cdb6ba4c": "负责人筛选",
  "ui_57a44a94": "全部负责人",
  "ui_22a94da2": "搜索产品名称 / SKU / 条码",
  "ui_dbdccc35": "更多筛选",
  "ui_7ed3bd8d": "创建开始日期",
  "ui_2dfe0a25": "创建结束日期",
  "ui_2779eb55": "开发状态筛选",
  "ui_56408792": "供应商筛选",
  "ui_10524d5c": "产品标签筛选",
  "ui_a3520746": "包装类型筛选",
  "ui_ee9f4037": "当前按 ",
  "ui_ec7a295b": " 查看",
  "ui_04e50f69": "同步图片",
  "ui_9f07d2ce": "更多操作",
  "ui_3630e189": "添加产品标签",
  "ui_92cc9d93": "删除产品标签",
  "ui_19ef1b61": "删除图片",
  "ui_fb89413e": "同步产品规格",
  "ui_623feb59": "添加1688配对",
  "ui_3b2ee82d": "已选择 ",
  "ui_c90eaab2": " 个产品",
  "ui_68239e7d": "当前筛选 ",
  "ui_b7188f93": " 个；表头仅勾选当前筛选结果",
  "ui_d24c10d3": "图片",
  "ui_094afb41": "型号 / 单位",
  "ui_310a4bde": "属性 / 材质",
  "ui_7b7a4963": "分类 / 品牌",
  "ui_3ddb0cf3": "负责人 / 时间",
  "ui_d7037b04": "批量产品操作",
  "ui_3efd69d1": "批量编辑产品",
  "ui_169bfc16": "确认删除产品",
  "ui_623ec3a4": "确认删除图片",
  "ui_e7260f31": "将对已选择的 ",
  "ui_767d4f46": " 个产品操作。",
  "ui_7a035624": "批量编辑字段",
  "ui_95b848c7": "批量编辑值",
  "ui_ee554c92": "批量标签",
  "ui_31360350": "保存采购链接，不连接或修改1688平台。",
  "ui_0c64f478": "确认批量操作",
  "ui_823bb38b": "产品档案.csv",
  "ui_b8685257": "暂无图片",
  "ui_16673aa5": "导入产品档案",
  "ui_8b324e43": "产品导入模板.csv",
  "ui_53f7eaa4": "CSV / TSV，按本地SKU新增或更新，最多1000条。品牌和供应商填写已存在的ID。全部记录校验成功后一次保存。",
  "ui_2f037167": "选择产品文件",
  "ui_82c67758": "文件不能超过4MB",
  "ui_3b641f9e": "产品导入内容",
  "ui_d4d8fd93": "保存失败，原有数据和导入内容已保留",
  "ui_cc6eda86": "确认导入产品",
  "ui_f2b8427b": " 条产品待导入",
  "ui_843ad1f1": "产品导入预览",
  "ui_38eaf01e": "产品条码预览",
  "ui_bb89341b": "产品条码预览 · CODE128",
  "ui_40c85eb6": "每个产品标签份数",
  "ui_0569da7c": "打印窗口被阻止，请下载打印文件后打开",
  "ui_e89222c5": "打开打印窗口",
  "ui_5167dc11": "产品条码打印.html",
  "ui_d408db31": "下载打印文件",
  "ui_76b3b50f": "同步产品字段",
  "ui_50619b06": "仅从已配对店铺的真实商品缓存补齐空值，已有本地图片、规格和净毛重、尺寸、成本均保留。",
  "ui_c3ebcd0f": "图片规格同步店铺",
  "ui_2de5e589": "请选择已配对美国站店铺",
  "ui_1bb964c8": "规格包含型号、单位、材质及库存属性。页面或报表未提供字段时不会显示同步成功。",
  "ui_5954b583": "商品缓存已刷新，请确认补齐字段",
  "ui_2f7db6b3": "先只读刷新平台商品",
  "ui_d0be57b7": "没有完成字段补齐，请查看页面错误",
  "ui_bac5fdc9": "从缓存补齐字段",
  "ui_008a015f": "外箱尺寸长 (cm)",
  "ui_2b01755a": "外箱尺寸宽 (cm)",
  "ui_d4efd1df": "外箱尺寸高 (cm)",
  "ui_b113d0cd": "规格属性名 1",
  "ui_7e1d46d6": "规格属性名 2",
  "ui_59f78016": "规格属性名 3",
  "ui_fe359dc2": "规格属性值 1",
  "ui_8cecf8c8": "规格属性值 2",
  "ui_651ef5ff": "规格属性值 3",
  "ui_185c6be7": "所属店铺",
  "ui_1d8c7e68": "加急",
  "ui_b5141d3d": "是",
  "ui_0c70665b": "否",
  "ui_19aa8ecf": "提交采购单",
  "ui_2cc96dca": "下单采购单",
  "ui_7bfb1fe9": "标记已收货",
  "ui_c57046f7": "作废采购单",
  "ui_959e92fa": "打印采购单",
  "ui_b1c9b147": "含税单价",
  "ui_b2db0d03": "操作记录",
  "ui_0bfa1e3e": "采购操作记录",
  "ui_08a85f4a": "提交",
  "ui_b290cc7c": "下单",
  "ui_49d8eba7": "已收货",
  "ui_d1a61d66": "作废",
  "ui_ca6d0128": "原状态",
  "ui_b4520f65": "新状态",
  "ui_d85f75cf": "只允许已下单的待到货采购单登记收货；登记只记录实收量，库存由入库单确认后增加。",
  "ui_169707dd": "查看采购单详情",
  "ui_58e33250": "已完成或已作废采购单不能编辑",
  "ui_2027c1b9": "请添加采购商品",
  "ui_21855466": "保存采购单修改",
  "ui_fd95c214": "生成采购单",
  "ui_3872115a": "撤销采购修改",
  "ui_7431ceb4": "生成后持久保存到待提交列表，再提交、下单和登记收货。产品单价为含税单价，额外税费单独汇总。",
  "ui_e8df0587": "基本信息",
  "ui_47d95068": "留空自动生成",
  "ui_ade9f5ce": "请选择供应商",
  "ui_fe55c863": "请选择采购仓库",
  "ui_1fb56359": "未关联店铺",
  "ui_efc8fdb3": "采购商品",
  "ui_70aa1f77": "供应商报价 · 单价含税",
  "ui_3c5eea71": "选择可采购商品",
  "ui_05d1a642": "添加采购商品",
  "ui_8e0f670f": "采购商品编辑",
  "ui_0388491a": "采购数量",
  "ui_d7f761d2": "商品金额",
  "ui_91b4bb41": "移除采购商品",
  "ui_3e02a381": "已有到货、付款或关联作业，商品行及供应商、仓库保留原值。",
  "ui_5a7b70de": "费用与备注",
  "ui_43d1a14f": "优惠金额",
  "ui_49ea6d1d": "额外税费",
  "ui_243b3cd0": "标记为加急采购",
  "ui_17fcb43c": "金额汇总",
  "ui_ba66d8e9": "采购运费",
  "ui_68704317": "批量提交",
  "ui_fdd3cfda": "批量下单",
  "ui_acb6bb97": "批量已收货",
  "ui_d6ed15fd": "批量作废",
  "ui_7c3fe469": "待到货数量",
  "ui_dafe9028": "执行中采购未付",
  "ui_e9c85eb5": "已下单未付，币种分开统计",
  "ui_37af11fb": "导入采购单",
  "ui_956038d8": "到货状态",
  "ui_18859edc": "未到货",
  "ui_d4feda5d": "部分到货",
  "ui_11578e44": "全部到货",
  "ui_116bbd76": "未付款",
  "ui_5aab6eac": "部分付款",
  "ui_917010af": "国家（地区）",
  "ui_bf2b489e": "采购员筛选",
  "ui_106c73f5": "重置采购筛选",
  "ui_59f703d9": "采购创建开始日期",
  "ui_f4a5eade": "采购创建结束日期",
  "ui_5cdb1e92": "采购单号 / SKU / 商品名称",
  "ui_8952167c": "仅加急采购",
  "ui_31562b8c": " 笔",
  "ui_524ce379": "表头仅勾选当前筛选结果",
  "ui_54570af4": "导出采购单",
  "ui_869bf38a": "预计到货 ",
  "ui_6cab0cbd": "另 ",
  "ui_880186e8": " 个SKU",
  "ui_6f0546de": "付款",
  "ui_6b4dce44": "确认采购操作",
  "ui_36f33ada": "确认",
  "ui_8f853fb0": "本次处理 ",
  "ui_a2784c5d": " 笔采购单。全部校验成功后一次保存。",
  "ui_87dca0f0": "将剩余待到货数量全部登记为已收货，不直接增加仓库库存。实际分批到货请进入详情登记。",
  "ui_22c5365d": "保留采购单及操作历史。已有到货、付款或关联作业单据时不能作废。",
  "ui_8a4e9de0": "待处理采购单",
  "ui_82b7cf40": "当前状态",
  "ui_4eb350bc": "操作没有保存，请核对页面错误；选择和原资料已保留",
  "ui_79b0ec40": "采购单导入模板.csv",
  "ui_013de708": "下载采购模板",
  "ui_af50166f": "CSV / TSV，每行一个SKU；相同采购单号合并。供应商和仓库填写本地ID，全部校验后生成待提交采购单，不覆盖已有采购单。",
  "ui_7a4a1e94": "选择采购文件",
  "ui_9901dee9": "采购导入内容",
  "ui_5caf6545": "校验采购导入",
  "ui_abfa6462": "采购单未保存，导入内容已保留",
  "ui_cf33c74e": "确认导入采购单",
  "ui_394e62c3": "采购导入预览",
  "ui_84bec901": "采购单打印预览",
  "ui_d9bc4fa3": "将打印 ",
  "ui_3c9ffd51": " 笔已保存的采购单及真实商品明细。",
  "ui_f3dcc289": "打印窗口被阻止，请下载采购打印文件",
  "ui_e0535aa1": "打开采购打印窗口",
  "ui_d88ac8a9": "采购单打印.html",
  "ui_90e21e90": "下载采购打印文件",
  "ui_f4ee748e": "Amazon FBA · 美国站只读缓存。平台在库与实体海外仓独立统计，在途不计入在库，待发货属于预留。",
  "ui_9142bc15": "FBA站点",
  "ui_9b6903c5": "搜索 SKU 或 ASIN",
  "ui_b1402d73": "SKU / ASIN / 商品名称",
  "ui_867a25f9": "FBA库存状态",
  "ui_296de0e3": "正常",
  "ui_b52e4528": "缺货",
  "ui_680ed9bf": "低库存",
  "ui_e905196b": "FBA在库总量",
  "ui_7a4ed324": "可售",
  "ui_2f95feba": "预留",
  "ui_30610420": "待发货（含在预留）",
  "ui_7b19200d": "在途 / 补货中",
  "ui_e6d9de3b": "隐藏零在库",
  "ui_639de58e": "成本",
  "ui_857ca2a7": "店铺 / 站点",
  "ui_254c0d76": "库存状态",
  "ui_908d92ca": "在库优先按可售 + 预留 + 不可售计算；缺项时只显示来源提供的报告总量，缺失数量或成本不补零。成本按每行维护币种展示，不混币种合计。",
  "ui_6810caec": "查看海外仓 SKU 库存",
  "ui_71246ef0": "FBA仓储中心",
  "ui_151e774d": "成本信息",
  "ui_db80f6df": "FBA 库存成本",
  "ui_6c130d37": "预留（含待发货）",
  "ui_177ca092": "在途（在库外）",
  "ui_489ac430": "单位成本",
  "ui_99f0b65b": "成本金额",
  "ui_fab1bdd6": "FBA在库分布",
  "ui_e7bed865": "在途与库存预警",
  "ui_e27600b1": "预警阈值",
  "ui_468c2a02": "补货缺口",
  "ui_24415e5f": "查看海外仓备货",
  "ui_75bf794c": "FBA本地资料",
  "ui_1db45a9f": "本地单位成本",
  "ui_ddcf2811": "FBA成本币种",
  "ui_1526387f": "FBA安全库存",
  "ui_9cc71343": "FBA本地备注",
  "ui_206e46fc": "店铺 / FNSKU",
  "ui_64e3b343": "次品量",
  "ui_88bb2227": "待检量",
  "ui_75d5781e": "预警",
  "ui_2663fc13": "库存店铺",
  "ui_c69c050a": "库存分类",
  "ui_6f0aa7c7": "库存负责人",
  "ui_df12d18a": "库存国家",
  "ui_2695cb0f": "仓库类型",
  "ui_9b9fefa6": "本地仓",
  "ui_3955a15e": "库存开始日期",
  "ui_3efdca6e": "库存结束日期",
  "ui_8afda5e3": "库存搜索字段",
  "ui_0b0d512f": "综合搜索",
  "ui_1bb4451d": "搜索库存",
  "ui_bcd3b457": "名称 / SKU / 批次",
  "ui_3e7e5d11": "库存预警状态",
  "ui_f95ea7f4": "未启用",
  "ui_d7870c11": "库存SKU数",
  "ui_2a34a498": "仓库库存分布",
  "ui_2ce2ed31": "总量 ",
  "ui_6df26516": " · 可用 ",
  "ui_f121ab74": "需要关注",
  "ui_afb2a3d0": "低库存对象 ",
  "ui_7aaf96ad": " 个",
  "ui_34375d48": "查看在途明细",
  "ui_17056ee0": "查看完整库存",
  "ui_a8efabbf": "库存报表.csv",
  "ui_7f1571c7": "导出报表",
  "ui_54a83937": "导入库存",
  "ui_17884244": "生成报表",
  "ui_00ba8439": "设置安全库存",
  "ui_74da6002": "库存质检调整",
  "ui_5de4d00a": "仓库库存",
  "ui_f73df8c2": "SKU库存",
  "ui_eef033eb": "同仓相同SKU合并显示",
  "ui_7af9c378": "隐藏零库存",
  "ui_f1ebe2c3": "库存报表",
  "ui_f033d0ed": "返回库存明细",
  "ui_246888cb": "未找到此范围的库存对象",
  "ui_d60bb115": "批次明细",
  "ui_b950d26c": "SKU批次明细",
  "ui_e4f6a0c6": "仓库与店铺库存",
  "ui_ee064c80": "导出流水",
  "ui_b7404b0f": "流水仓库",
  "ui_07ab1ce7": "流水业务类型",
  "ui_1860a3dd": "流水开始日期",
  "ui_9471a3cf": "流水结束日期",
  "ui_32983b08": "搜索库存流水",
  "ui_dc42dd16": "预警店铺",
  "ui_dd8b0219": "未指定店铺 / 通用规则",
  "ui_11a3f458": "启用库存预警",
  "ui_118e9623": "检查周期（天）",
  "ui_a5827533": "站内提醒负责人",
  "ui_44e26638": "预警备注",
  "ui_f7e6a5f1": "当前库存与预警预览",
  "ui_83d742a8": "当前可用库存",
  "ui_8867125b": "当前缺口",
  "ui_ae107032": "提醒负责人",
  "ui_1d283c0d": "提醒在插件库存列表中展示，不发送外部通知。检查周期作为本地规则保存。",
  "ui_6e7065be": "检查周期",
  "ui_0640e3ce": "导出明细",
  "ui_b829be72": "待入库数量",
  "ui_6b4f6acf": "待入库",
  "ui_2bfa8a13": "已入库",
  "ui_061df230": "运输中",
  "ui_bbf52c66": "在途目的仓库",
  "ui_f1cf31ce": "搜索在途明细",
  "ui_1b28ec53": "在途单号",
  "ui_f43284b8": "来源仓库",
  "ui_7409a608": "未指定",
  "ui_659ba606": "在途店铺",
  "ui_6b75a353": "未关联",
  "ui_19a5ef59": "承运商",
  "ui_54904bf8": "发运时间",
  "ui_e8c78d21": "在途负责人",
  "ui_016b8fa3": "在途与在库分开；标记已入库不自动增加库存，本地通过入库单、海外通过实际快照维护，避免重复计数。",
  "ui_f28ef412": "快照调整",
  "ui_f37a24b9": "质检调整",
  "ui_3903c7d1": "快照记录",
  "ui_e9b34411": "维护实际库存快照并生成差异流水，独立于FBA，不提供仓位或出入库单。",
  "ui_2dbf33e8": "快照店铺ID",
  "ui_b7880dfa": "快照调整原因",
  "ui_140bd49d": "未分批",
  "ui_f4c51c93": "已盘点",
  "ui_fef96e34": "已撤销",
  "ui_4dbcdec8": "已驳回",
  "ui_c335828b": "作业数量趋势",
  "ui_25a0e021": "作业待办",
  "ui_436e0440": " 笔待处理",
  "ui_4742adaf": "账面数量",
  "ui_0d111522": "差异数量",
  "ui_cb43962e": "通知收货量",
  "ui_e66545e7": "收货量",
  "ui_67bad32b": "已检量",
  "ui_b02a8253": "可用出库量",
  "ui_3e022a73": "次品出库量",
  "ui_609a5d07": "待发货量",
  "ui_d51b17f6": "入库量",
  "ui_a294f37d": "良品量",
  "ui_99f074f3": "作业没有保存，请核对页面错误；原数据保持。",
  "ui_31def053": "作业单号",
  "ui_b18685ef": "作业店铺ID",
  "ui_2174fb01": "作业批次",
  "ui_c61620cf": "当前账面数量 ",
  "ui_80ed2cf4": "，开始盘点时保存范围快照。",
  "ui_411b7cd0": "次品数量",
  "ui_9b7ae052": "待检数量",
  "ui_58381120": "作业加急",
  "ui_b38d5e95": "保存单据修改",
  "ui_8ea43f18": "打印单据",
  "ui_bdc673c2": "创建人",
  "ui_c6f39873": "开始盘点",
  "ui_5e8577c4": "提交审批",
  "ui_43cab215": "编辑商品明细",
  "ui_a21edf9d": "驳回收货单",
  "ui_fd8396cb": "撤销 / 作废单据",
  "ui_b718141c": "查看仓位",
  "ui_3efd1b39": "收货不增加在库；入库 / 出库 / 盘点在确认时原子更新库存和流水，重复确认不重复记账。",
  "ui_bc50110d": "导出单据",
  "ui_b683290e": "单据仓库筛选",
  "ui_9e29cc8b": "单据类型筛选",
  "ui_e6087de9": "单据开始日期",
  "ui_eb085709": "单据结束日期",
  "ui_10c94164": "批量操作",
  "ui_1bd1a3f1": "盘点单号",
  "ui_d5cda39a": "单号 / 类型",
  "ui_e8d551c9": "仓库 / 店铺",
  "ui_3f7cfe38": "盘点人",
  "ui_d7bfe7b5": "打印",
  "ui_d28011fd": "确认作业操作",
  "ui_ff5b8047": "批量操作 · ",
  "ui_9d8d69db": " 笔单据，全部校验后一次保存。",
  "ui_a52c091c": "作业操作",
  "ui_3497bfaa": "提交单据",
  "ui_e5d036ec": "确认盘点差异",
  "ui_e05e5529": "审批通过并确认收货",
  "ui_abf1db26": "确认作业",
  "ui_089e6ed3": "驳回",
  "ui_5f9c20c5": "撤销 / 作废",
  "ui_1dc41ec5": "Amazon · 美国站 · 平台只读缓存，本地资料独立保存",
  "ui_dddf9d1b": "已发货 / 已完成",
  "ui_8c20e7fe": "售后跟进",
  "ui_0ba9fc75": "售后中",
  "ui_3a7be95f": "自发货 / 平台发货",
  "ui_f8df3493": "同步订单",
  "ui_28dbc9f3": "导出订单",
  "ui_91088770": "平台",
  "ui_db25412e": "自发货 / FBM",
  "ui_00903810": "平台发货 / FBA",
  "ui_6def4cca": "订单类型",
  "ui_9fcb6872": "普通订单",
  "ui_a980c975": "换货订单",
  "ui_3ed62b74": "补发订单",
  "ui_8ba29356": "订单搜索字段",
  "ui_96885479": "订单单号",
  "ui_c237b665": "收件人",
  "ui_bccaa817": "搜索销售订单",
  "ui_7681f84f": "订单标记筛选",
  "ui_9c04d57f": "无标记",
  "ui_becfbebc": "重点关注",
  "ui_f27afa5e": "优先发货",
  "ui_26963572": "标记",
  "ui_7378abf1": "添加备注",
  "ui_a6e6aeb9": "商品信息 / 品名 / SKU",
  "ui_a1243cc8": "订单金额 / 利润",
  "ui_f079fef5": "预计利润 ",
  "ui_c23c00ba": "发货 ",
  "ui_9eaf7ca6": "收件信息",
  "ui_eb61d3ff": "买家留言 / 备注",
  "ui_c88ee451": "筛选订单金额 ",
  "ui_1613e91d": "暂无数据（部分金额缺失）",
  "ui_965b16da": "订单操作记录",
  "ui_9fad24e2": "记录",
  "ui_798568c9": "发货",
  "ui_c0b3fbff": "完成",
  "ui_7774b506": "订单概览",
  "ui_96c3b122": "商品明细",
  "ui_b08e0169": "站点 / 币种",
  "ui_c1b59a45": "最晚发货时间",
  "ui_d7a5f76d": "最近同步",
  "ui_c9a31170": "代收税额",
  "ui_f1c91e1d": "退款",
  "ui_a40050cb": "预计利润",
  "ui_59d1e357": "预计利润率",
  "ui_205b7d01": "查看完整收货与物流",
  "ui_564cd2a3": "管理备注与标记",
  "ui_2d1b6409": "费用使用订单币种。费用、代收税额或退款不完整时利润保持暂无数据；本地核对值不改变平台金额。",
  "ui_bd8ff7c2": "订单费用明细",
  "ui_b97e701f": "本地核对代收税额",
  "ui_b1cb24fc": "本地核对退款",
  "ui_db428523": "金额与预计利润",
  "ui_3e8ff34d": "净收入（不含税）",
  "ui_71958b27": "恢复已保存费用",
  "ui_d88c6ccc": "平台物流",
  "ui_0cadc29e": "发货信息",
  "ui_e2777c78": "发货仓库",
  "ui_b2cd6007": "保存物流信息",
  "ui_002f5698": "平台发货、未付款和已取消订单仅查看；本地回填不通知平台，也不扣减库存。",
  "ui_133fb6dd": "配送状态",
  "ui_1f1ba55e": "内部备注",
  "ui_50ddb892": "收起译文",
  "ui_a5bfc8b6": "查看译文 / 填写译文",
  "ui_07160e36": "此处保存人工核对译文，不自动生成翻译。",
  "ui_845e4779": "本地核对译文",
  "ui_a560dbbc": " 条已保存记录",
  "ui_b5718489": "打印窗口被阻止，请下载打印文件",
  "ui_dff8b1cd": "打印记录",
  "ui_0f3a59a8": "导入需要1至1000条库存",
  "ui_d8a3b72c": "请使用库存导入模板",
  "ui_e3538c45": "字段数量不一致",
  "ui_eeb5cf5f": "仓库不属于当前范围",
  "ui_38cb32c3": "本地SKU不存在",
  "ui_0c75e49c": "库存数量不能为空",
  "ui_ec526ad0": "库存数量需为非负数",
  "ui_cb62ebd6": "当前",
  "ui_1595f38d": "海外实体仓快照会生成差异流水",
  "ui_33edb09f": "本地库存仅支持无流水的期初导入，后续请用入库或盘点",
  "ui_0e3fb4a2": "。全部校验后一次保存。",
  "ui_0de85333": "库存导入模板.csv",
  "ui_2dd533bc": "下载库存模板",
  "ui_4fb65dfa": "选择库存文件",
  "ui_56696d23": "库存导入内容",
  "ui_0bb56048": "校验库存导入",
  "ui_b4577f06": "库存未保存，请核对页面错误",
  "ui_09853504": "确认导入库存",
  "ui_249617ce": "库存导入预览",
  "ui_c99ed4cb": "库存总量保持，调整次品及待检量并记录流水。",
  "ui_628438c3": "质检没有保存，请核对页面错误",
  "ui_fd59ab01": "质检库存记录",
  "ui_76896422": "无仓位",
  "ui_cbfa609c": "质检后次品量",
  "ui_b31ff5c7": "质检后待检量",
  "ui_11a430a8": "质检调整原因",
  "ui_4f0353ab": "保存质检调整",
  "ui_7d624abe": "仓库名称 / 编码",
  "ui_faa9184e": "所在地区",
  "ui_24fdf863": "仓位数",
  "ui_9ec2a8ae": "SKU数",
  "ui_c9d062cc": "可用数量",
  "ui_53788fa7": "锁定数量",
  "ui_d130e58d": "仓容占用",
  "ui_d735141a": "未设置容量",
  "ui_0fb688b7": "流水",
  "ui_95d6dc1b": "仓库库存流水",
  "ui_4cd9b687": "仓库流水.csv",
  "ui_7ee726db": "返回仓库明细",
  "ui_efed8fd8": "SKU / 单号 / 批次",
  "ui_37f4f55c": "编辑仓库",
  "ui_b7489c5f": "管理仓位",
  "ui_2a701b69": "仓位分布",
  "ui_e53ee671": "仓库仓位分布",
  "ui_62791617": "剩余容量",
  "ui_fe5d8477": "仓库报表",
  "ui_14cf62d1": "仓库筛选",
  "ui_0388c38f": "仓库状态筛选",
  "ui_b63e8811": "多SKU混放",
  "ui_b297b057": "不同批次混放",
  "ui_eb60dec9": "仓位编码 / 名称",
  "ui_cd9784b6": "位置 / 类型",
  "ui_7bb29ea9": "编辑仓位",
  "ui_44cb4752": "打印仓位标签",
  "ui_2549596d": "状态原因",
  "ui_4a044484": "不允许",
  "ui_ce7ef28b": "允许",
  "ui_334cd24f": "允许存放范围",
  "ui_4ed2293b": "可拣数量",
  "ui_d79f6219": "管理状态筛选",
  "ui_462954e7": "未填写库区",
  "ui_43df344d": "未填写货架",
  "ui_ee618f2d": "关闭错误提示",
  "ui_ddb96887": "头程运费测算",
  "ui_4fb16c17": "按箱规计算整票运费，派送方式及费用来自物流渠道。固定费用整票收取一次，每箱分别比较毛重与材积重并按渠道规则进位。",
  "ui_02eee34b": "请选择已维护费用的渠道",
  "ui_f2251381": "派送方式",
  "ui_9989c605": "请先选择物流渠道",
  "ui_d4f835c5": "结算货币",
  "ui_828ef940": "渠道货币",
  "ui_702171c4": "单品总数量",
  "ui_26b6f731": "总箱数",
  "ui_9244c7fe": "总方数 m³",
  "ui_935a9c37": "渠道费用：",
  "ui_7f051905": "未填写",
  "ui_053f98c9": "；整票固定费用 ",
  "ui_adb174b0": "。材积系数 ",
  "ui_e4949e50": "箱规 ",
  "ui_15e22c81": "移除箱规 ",
  "ui_e9722902": "箱数",
  "ui_b3bb0010": "每箱单品数量",
  "ui_68935af2": "每箱包装毛重",
  "ui_c55b878a": "磅 lb",
  "ui_36ca594a": "厘米 cm",
  "ui_0837b199": "英寸 in",
  "ui_fa60a7bf": "增加箱规",
  "ui_f798f6f9": "头程运费已计算",
  "ui_7de28f4b": "计算头程运费",
  "ui_793b5bc4": "头程测算结果",
  "ui_317f5549": "整票运费",
  "ui_81f9bff1": "单品分摊运费",
  "ui_88faa325": "平均每箱运费",
  "ui_e297347d": "计费重量 kg",
  "ui_06fd2835": "总件数",
  "ui_1d3390e3": "总包装毛重 kg",
  "ui_d9b040bd": "总材积重 kg",
  "ui_844fa14f": "渠道原币运费",
  "ui_2eac230a": "结算汇率",
  "ui_15f0a1b0": "头程运费箱规明细",
  "ui_51fbf4db": "箱规",
  "ui_bcd81d71": "件数",
  "ui_eecbdadc": "毛重 kg",
  "ui_c1df6a8c": "材积重 kg",
  "ui_4c203c04": "计费重 kg",
  "ui_95dfa831": "方数 m³",
  "ui_8d0964c8": "原币与结算币金额分别显示，换汇使用未舍入金额后按分舍入。单品分摊为显示值，汇总以整票运费为准。",
  "ui_0e5809e9": "方案类型",
  "ui_50c272e4": "头程运费",
  "ui_c89a5ef3": "历史费用方案",
  "ui_ffc62430": "金额",
  "ui_60343e92": "历史方案",
  "ui_5e081640": "历史方案保留原计算口径；新建方案使用头程运费计算。",
  "ui_8be616e2": "删除测算方案",
  "ui_3172ff9a": "确认删除测算方案",
  "ui_3a95f927": "日期按入库日期筛选现有库存，不代表历史时点库存；缺少入库日期 ",
  "ui_74d253ee": " 条，选择日期后不计入。合并记录按实际匹配批次汇总。",
  "ui_602bf43e": "返回全部日期记录",
  "ui_90ef863e": "查看无入库日期记录",
  "ui_f991f78d": "派送方式和目的国不能为空",
  "ui_a340448a": "每 m³ 费率",
  "ui_e6624a28": "进入头程运费测算",
  "ui_50e69a96": "计费方式",
  "ui_b0dad7ae": "按重量 kg",
  "ui_852de1ef": "按方数 m³",
  "ui_99851429": "导入供应商",
  "ui_0006d696": "新增",
  "ui_3e3f6bc0": "列表.csv",
  "ui_460b3574": "不可用",
  "ui_275c88bb": "返回有效资料",
  "ui_07d8163c": "已归档资料",
  "ui_7abafb81": "供应商代码 / 名称 / 联系人",
  "ui_83d7d896": "品牌名称 / 所有者",
  "ui_e562f16b": "供应商规模",
  "ui_d2730fac": "供应商级别",
  "ui_df4c4789": " 家",
  "ui_e0534b8a": "恢复",
  "ui_599d015e": "停用或归档保留历史关联；有关联的资料删除后归档，可恢复。",
  "ui_3665d8ee": "不可用品牌禁止新关联，已有产品仍保留原品牌。",
  "ui_1be12111": "对已选择的 ",
  "ui_a2071343": " 家执行",
  "ui_2745043d": "删除（有关联时归档）",
  "ui_2316a99b": "。全部校验后保存。",
  "ui_7cc2d124": "CSV / TSV，按 ID 或代码更新，最多1000条，全部校验后保存。",
  "ui_5bc90b9a": "供应商导入模板.csv",
  "ui_f0d3ef14": "下载供应商模板",
  "ui_b19493bf": "供应商导入文件",
  "ui_8ff56cb3": "供应商导入内容",
  "ui_cb3ddb8a": "确认导入供应商",
  "ui_4af22498": "取消新增",
  "ui_7d432cf3": "品名",
  "ui_b8c43947": "外箱重量",
  "ui_2996ebaa": "编辑产品",
  "ui_b5c1ae6b": "产品概览",
  "ui_fc2b8884": "未设置品牌",
  "ui_54b89f90": "未分类",
  "ui_a745633b": " · 产品负责人：",
  "ui_5b2160bb": "资料完整度",
  "ui_09ca33ef": "平台配对",
  "ui_a076c575": "产品基本资料",
  "ui_513d26fc": "图片与产品条码",
  "ui_220084f3": "暂无有效条码",
  "ui_91546202": "产品图片 ",
  "ui_e9e0fdc2": " 张",
  "ui_17c84b1f": "关键采购与包装信息",
  "ui_319dfac3": "产品操作记录",
  "ui_cee24ecb": "返回产品详情",
  "ui_700c885f": "图片上传中…",
  "ui_3222cbbc": "主图在产品列表展示。支持JPG、PNG、GIF，每张不超过5MB，最多100张，长宽各不超过10000像素。",
  "ui_b78bab59": "最多100张图片",
  "ui_8f71702f": "图片上传服务尚未加载",
  "ui_ae43d3b9": "每张图片不能超过5MB",
  "ui_67e403a2": "图片损坏，无法解码",
  "ui_1e9e3797": "返回有效产品",
  "ui_177795a0": "已归档产品",
  "ui_30faedf5": "恢复产品",
  "ui_cda5b6e9": "确认归档删除产品",
  "ui_220c22d1": "产品将归档隐藏，历史记录保留，可在已归档中恢复。",
  "ui_cf2abf0c": "日本",
  "ui_68c77e15": "北京",
  "ui_4a8f605b": "中欧",
  "ui_d055c399": "英国",
  "ui_fddc9a19": "美东",
  "ui_a8f7601a": "太平洋",
  "ui_89d579b5": "时钟设置",
  "ui_c2cecbff": "最多选择5个地区，自动采用当地夏令时。",
  "ui_5e5630c2": "保存时钟"
}) });
var localeKeyFor = (label) => typeof label === "string" ? phraseKeys[label] : void 0;
function createTranslator(bound) {
  return (label) => {
    if (typeof label !== "string") return label;
    const key = localeKeyFor(label);
    if (!key) return label;
    const translated = bound(key);
    return typeof translated === "string" && translated !== key ? translated : localeDictionaries.zh[key] || label;
  };
}
function localeFace(service) {
  return { subscribe: (listener) => service.subscribe(listener), getSnapshot: () => service.getSnapshot() };
}

// src/store-locales.mjs
var storeLocales = {
  zh: {
    official: "紫鸟官方授权（推荐）",
    cliNote: "如果这台电脑已授权过紫鸟 CLI，可直接连接。首次使用请完成网页授权，并保持紫鸟客户端登录。",
    connectCli: "连接已授权账号",
    authorize: "首次授权 / 更换账号",
    cliAccount: "授权配置",
    apiMode: "API Key 连接",
    advanced: "高级连接：手动输入 API Key",
    authWaiting: "等待你在紫鸟官方页面确认授权",
    authPreparing: "正在获取授权链接…",
    authOpen: "打开紫鸟官方授权页",
    authNote: "网页授权完成后自动加载店铺。请核对授权的企业和账号；授权会新增并切换紫鸟 CLI 配置。",
    authCancel: "取消授权",
    authCancelled: "已停止等待授权。若已在网页确认，紫鸟可能已保存配置，可点击连接已授权账号检查。",
    CLI_MISSING: "紫鸟连接组件缺失，请修复 OLDA 安装或在高级连接中使用 API Key。",
    CLI_AUTH_REQUIRED: "尚未找到有效授权，请点击首次授权并在网页确认。",
    CLI_ACCOUNT_CHANGED: "紫鸟 CLI 的账号或配置已切换，操作已停止。请核对账号并重新连接。",
    CLI_FAILED: "紫鸟 CLI 未完成操作，请启动并登录紫鸟；首次使用请完成网页授权。",
    CLI_TIMEOUT: "紫鸟操作或授权等待已超时，请检查客户端与网络后重新连接。",
    nav: "店铺管理",
    title: "连接亚马逊店铺",
    intro: "通过紫鸟官方授权连接本机客户端，选择店铺查询信息。商品和广告修改先预览，再由你确认提交。",
    key: "紫鸟 API Key",
    keyPlaceholder: "输入 API Key",
    keyNote: "Key 保存在 OLDA 本机凭据库，不显示原值，不发送给模型。",
    connect: "连接并保存",
    refresh: "刷新店铺",
    disconnect: "移除连接",
    disconnectAsk: "仅移除 OLDA 保存的连接；紫鸟授权、CLI 配置和店铺窗口保留。",
    disconnectConfirm: "确认移除连接",
    connected: "已保存连接",
    unconfigured: "尚未连接",
    busy: "处理中…",
    select: "选择亚马逊店铺",
    choose: "请选择店铺",
    open: "打开紫鸟后台",
    inspect: "读取当前页面",
    pageNote: "在紫鸟中打开所选店铺的商品编辑页或广告编辑页，再读取当前页面。支持可明确识别的标题、价格、预算、竞价、启停表单；其他页面请在后台操作。",
    empty: "当前授权下没有可用的亚马逊店铺。",
    query: "页面信息",
    fields: "可修改字段",
    noFields: "当前页面没有可安全修改的字段。请先在紫鸟打开具体商品或广告的编辑表单。",
    field: "选择字段",
    value: "新值",
    preview: "预览修改",
    confirmation: "确认这项修改",
    before: "当前值",
    after: "修改后",
    object: "操作对象",
    confirmLabel: "我已核对店铺、对象、字段和新值，同意提交修改",
    confirm: "确认提交到亚马逊",
    cancel: "取消修改",
    expired: "确认有效期已结束，请重新读取并预览。",
    submitted: "已点击页面保存按钮，尚未验证亚马逊是否保存成功。请在紫鸟后台核对结果，不要直接重复提交。",
    starting: "紫鸟正在准备店铺浏览器，请就绪后再读取页面。",
    opened: "已打开或复用所选紫鸟店铺窗口。",
    receipts: "最近修改回执",
    unknown: "结果未知，请到亚马逊后台核对；不要重复提交。",
    notSubmitted: "未提交，请重新核对页面；输入框可能已变化。",
    noReceipts: "尚无修改提交记录。",
    saved: "连接已验证并保存。",
    disconnected: "OLDA 连接已移除。",
    confirmExpiry: "确认有效期至",
    status: "启停",
    titleField: "商品标题",
    price: "商品价格",
    budget: "广告预算",
    bid: "广告竞价",
    fieldKind: "修改类型",
    accountNotice: "紫鸟连接成功不代表亚马逊账号没有访问限制，也不代表零关联风险。",
    KEY_REQUIRED: "请先连接已授权账号，或完成首次授权。",
    INVALID_KEY: "请输入有效的 API Key。",
    AUTH_REQUIRED: "Key 无效或与当前紫鸟账号不一致，请核对授权、终端绑定和登录账号。",
    BRIDGE_UNAVAILABLE: "无法连接本机紫鸟客户端，请启动并登录紫鸟后重试。",
    BRIDGE_FAILED: "紫鸟未完成操作，请检查客户端状态和授权。",
    INVALID_RESPONSE: "紫鸟返回的数据不完整或版本不兼容，未发布新结果。",
    INVALID_BRIDGE: "紫鸟连接地址必须使用本机 loopback HTTP 地址。",
    UNKNOWN_STORE: "当前账号已无权访问所选店铺，请刷新列表。",
    AMAZON_ONLY: "本版仅支持亚马逊店铺。",
    AMAZON_PAGE_REQUIRED: "请在所选紫鸟店铺中打开亚马逊美国站或广告后台页面。",
    LOGIN_REQUIRED: "请在紫鸟店铺窗口完成亚马逊登录或验证码。",
    FIELD_UNAVAILABLE: "未找到可明确识别的修改字段，请重新读取编辑页。",
    INVALID_VALUE: "请填写与当前值不同的有效新值。金额必须大于 0，最多两位小数；标题最多 200 字符。",
    CONFIRM_REQUIRED: "请核对修改内容并勾选人工确认。",
    PROPOSAL_EXPIRED: "修改预览已失效，请重新读取并预览。",
    PAGE_CHANGED: "页面、字段或原值已变化，未提交保存。请在紫鸟核对后重新读取。",
    WRITE_UNKNOWN: "修改可能已经提交，结果未知。请到亚马逊后台核对，不要重试原修改。",
    CANCELLED: "操作已取消，请重新检查当前状态。",
    CLOSED: "服务已关闭，请重新打开设置。",
    INVALID_REQUEST: "请求不受支持，请重新打开店铺管理。",
    STORE_FAILED: "店铺操作失败，请检查连接后重试。"
  },
  en: {
    official: "Official Ziniao authorization (recommended)",
    cliNote: "Connect directly if Ziniao CLI is already authorized on this computer. Otherwise authorize in the browser and keep the Ziniao client signed in.",
    connectCli: "Connect authorized account",
    authorize: "First authorization / Switch account",
    cliAccount: "Authorized profile",
    apiMode: "API Key connection",
    advanced: "Advanced: Enter API Key manually",
    authWaiting: "Waiting for your approval on the official Ziniao page",
    authPreparing: "Getting authorization link…",
    authOpen: "Open official Ziniao authorization",
    authNote: "Stores load automatically after approval. Check the company and account. Authorization adds and activates a Ziniao CLI profile.",
    authCancel: "Cancel authorization",
    authCancelled: "Stopped waiting. If you already approved in the browser, Ziniao may have saved a profile. Connect the authorized account to check.",
    CLI_MISSING: "The Ziniao connection component is missing. Repair OLDA or use an API Key under Advanced.",
    CLI_AUTH_REQUIRED: "No valid authorization found. Start first-time authorization and approve in the browser.",
    CLI_ACCOUNT_CHANGED: "The Ziniao CLI account or profile changed. Operation stopped. Check the account and reconnect.",
    CLI_FAILED: "Ziniao CLI did not complete the operation. Start Ziniao and sign in; complete browser authorization on first use.",
    CLI_TIMEOUT: "Ziniao operation or authorization timed out. Check the client and network before reconnecting.",
    nav: "Store management",
    title: "Connect Amazon stores",
    intro: "Connect the local client with official Ziniao authorization and select a store to query. Product and advertising edits require your preview and confirmation.",
    key: "Ziniao API Key",
    keyPlaceholder: "Enter API Key",
    keyNote: "OLDA stores the Key in its local credential store, never returns its value or sends it to the model.",
    connect: "Connect and save",
    refresh: "Refresh stores",
    disconnect: "Remove connection",
    disconnectAsk: "Remove only the connection saved by OLDA. Ziniao authorization, CLI profiles and store windows remain intact.",
    disconnectConfirm: "Confirm removal",
    connected: "Connection saved",
    unconfigured: "Not connected",
    busy: "Working…",
    select: "Select an Amazon store",
    choose: "Select a store",
    open: "Open Ziniao store",
    inspect: "Read current page",
    pageNote: "Open the selected store’s product or advertising edit page in Ziniao, then read it here. Only clearly identifiable title, price, budget, bid and status forms are supported; use the backend for other pages.",
    empty: "No Amazon stores are available under this authorization.",
    query: "Page information",
    fields: "Editable fields",
    noFields: "No safely editable fields were found. Open a specific product or advertising edit form in Ziniao first.",
    field: "Select a field",
    value: "New value",
    preview: "Preview edit",
    confirmation: "Confirm this edit",
    before: "Current value",
    after: "New value",
    object: "Target",
    confirmLabel: "I checked the store, target, field and new value and authorize this submission.",
    confirm: "Confirm submission to Amazon",
    cancel: "Cancel edit",
    expired: "The confirmation expired. Read the page and preview again.",
    submitted: "The page save button was clicked. Amazon persistence has not been verified. Check the result in Ziniao before submitting again.",
    starting: "Ziniao is preparing the store browser. Read the page after it is ready.",
    opened: "The selected Ziniao store window was opened or reused.",
    receipts: "Recent edit receipts",
    unknown: "Outcome unknown. Check Amazon before submitting again.",
    notSubmitted: "Not submitted. Check the page again; the input may have changed.",
    noReceipts: "No edit submissions yet.",
    saved: "Connection verified and saved.",
    disconnected: "OLDA connection removed.",
    confirmExpiry: "Confirmation expires at",
    status: "Advertising status",
    titleField: "Product title",
    price: "Product price",
    budget: "Advertising budget",
    bid: "Advertising bid",
    fieldKind: "Edit type",
    accountNotice: "A Ziniao connection does not verify unrestricted Amazon access or guarantee no account association.",
    KEY_REQUIRED: "Connect an authorized account or complete first-time authorization.",
    INVALID_KEY: "Enter a valid API Key.",
    AUTH_REQUIRED: "The Key is invalid or does not match the signed-in account. Check authorization, terminal binding and account.",
    BRIDGE_UNAVAILABLE: "Cannot reach the local Ziniao client. Start it and sign in before retrying.",
    BRIDGE_FAILED: "Ziniao did not complete the operation. Check client status and authorization.",
    INVALID_RESPONSE: "Ziniao returned incomplete or incompatible data. No new result was published.",
    INVALID_BRIDGE: "The Ziniao URL must be a local loopback HTTP address.",
    UNKNOWN_STORE: "This account no longer has access to that store. Refresh the list.",
    AMAZON_ONLY: "This version supports Amazon stores only.",
    AMAZON_PAGE_REQUIRED: "Open Amazon US Seller Central or Advertising in the selected Ziniao store.",
    LOGIN_REQUIRED: "Complete Amazon sign-in or verification in the Ziniao store window.",
    FIELD_UNAVAILABLE: "No unambiguous editable field was found. Read the edit page again.",
    INVALID_VALUE: "Enter a valid new value different from the current value. Amounts must be positive with at most two decimal places; titles are limited to 200 characters.",
    CONFIRM_REQUIRED: "Review the edit and check the confirmation box.",
    PROPOSAL_EXPIRED: "The preview expired. Read the page and preview again.",
    PAGE_CHANGED: "The page, field or original value changed. Save was not submitted. Check Ziniao and read again.",
    WRITE_UNKNOWN: "The edit may have been submitted. Check Amazon and do not retry the same edit.",
    CANCELLED: "Operation cancelled. Check the current state again.",
    CLOSED: "The service closed. Reopen settings.",
    INVALID_REQUEST: "Unsupported request. Reopen store management.",
    STORE_FAILED: "Store operation failed. Check the connection before retrying."
  }
};

// src/client/StoreSettings.jsx
var import_react2 = __toESM(require("react"), 1);

// src/client/store-settings.css
var store_settings_default = ".olda-stores { color:var(--dsw-alias-label-primary); font:13px/1.6 var(--dsw-font-family); max-width:800px; min-width:0; padding:16px; overflow-wrap:anywhere; }\n.olda-stores * { box-sizing:border-box; }\n.olda-stores h2,.olda-stores h3 { font-weight:500; margin:0 0 12px; }\n.olda-stores h2 { font-size:18px; }\n.olda-stores h3 { font-size:15px; }\n.olda-stores section { padding:16px 0; border-bottom:1px solid var(--dsw-alias-border-l1); }\n.olda-stores p { margin:8px 0; }\n.olda-stores label { display:block; margin:8px 0; }\n.olda-stores input:not([type=checkbox]),.olda-stores select { width:100%; min-width:0; min-height:38px; padding:8px 12px; border:1px solid var(--dsw-alias-border-l2); border-radius:var(--dsw-radius-sm); background:var(--dsw-alias-bg-layer-1); color:inherit; font:inherit; }\n.olda-stores button { min-height:36px; max-width:100%; padding:7px 12px; border:1px solid var(--dsw-alias-border-l2); border-radius:var(--dsw-radius-sm); background:var(--dsw-alias-bg-layer-1); color:inherit; font:inherit; cursor:pointer; }\n.olda-stores button:disabled { opacity:.5; cursor:not-allowed; }\n.olda-stores :is(input,select,button):focus-visible { outline:2px solid var(--dsw-alias-brand-primary); outline-offset:2px; }\n.olda-stores-actions { display:flex; flex-wrap:wrap; gap:8px; margin-top:12px; }\n.olda-stores-muted,.olda-stores-url { color:var(--dsw-alias-label-secondary); }\n.olda-stores-error { border-left:3px solid var(--dsw-alias-brand-primary); padding:8px 12px; }\n.olda-stores-confirm { padding:16px!important; border:1px solid var(--dsw-alias-brand-primary)!important; border-radius:var(--dsw-radius-sm); }\n.olda-stores pre { max-height:280px; overflow:auto; white-space:pre-wrap; overflow-wrap:anywhere; font:inherit; padding:12px; background:var(--dsw-alias-bg-layer-1); border-radius:var(--dsw-radius-sm); }\n.olda-stores dl { display:grid; grid-template-columns:100px minmax(0,1fr); gap:8px; }\n.olda-stores dd { margin:0; white-space:pre-wrap; }\n.olda-stores .olda-stores-checkbox { display:flex; align-items:flex-start; gap:8px; }\n.olda-stores input[type=checkbox] { flex:none; margin-top:4px; }\n.olda-stores article { border-top:1px solid var(--dsw-alias-border-l1); padding:8px 0; }\n@media(max-width:480px) { .olda-stores { padding:12px; } .olda-stores dl { grid-template-columns:1fr; gap:4px; } }\n\n.olda-stores details { margin-top:16px; }\n.olda-stores summary { cursor:pointer; color:var(--dsw-alias-label-secondary); }\n.olda-stores a { color:var(--dsw-alias-brand-primary); }\n";

// src/client/StoreSettings.jsx
function StoreSettings({ call, t }) {
  const [key, setKey] = (0, import_react2.useState)(""), [configured, setConfigured] = (0, import_react2.useState)(false), [mode, setMode] = (0, import_react2.useState)(""), [profile, setProfile] = (0, import_react2.useState)(""), [auth, setAuth] = (0, import_react2.useState)(null), [stores, setStores] = (0, import_react2.useState)([]), [storeId, setStoreId] = (0, import_react2.useState)("");
  const [page, setPage] = (0, import_react2.useState)(null), [fieldId, setFieldId] = (0, import_react2.useState)(""), [value2, setValue] = (0, import_react2.useState)(""), [proposal, setProposal] = (0, import_react2.useState)(null), [agreed, setAgreed] = (0, import_react2.useState)(false);
  const [busy, setBusy] = (0, import_react2.useState)(false), [error, setError] = (0, import_react2.useState)(""), [notice, setNotice] = (0, import_react2.useState)(""), [receipts, setReceipts] = (0, import_react2.useState)([]), [remove, setRemove] = (0, import_react2.useState)(false);
  const authorization = (0, import_react2.useRef)(null), alive = (0, import_react2.useRef)(false), controller = (0, import_react2.useRef)(null), running = (0, import_react2.useRef)(false), confirmButton = (0, import_react2.useRef)(null);
  const clearPreview = () => {
    setProposal(null);
    setAgreed(false);
  };
  const kind = (k) => t(k === "title" ? "titleField" : k);
  async function request(payload) {
    if (running.current) return null;
    running.current = true;
    setBusy(true);
    setError("");
    setNotice("");
    try {
      const result = await call(payload, controller.current.signal);
      if (!alive.current) return null;
      return result;
    } catch (error2) {
      if (alive.current) {
        setError(error2.code || "STORE_FAILED");
        if (error2.code === "WRITE_UNKNOWN") clearPreview();
      }
      return null;
    } finally {
      running.current = false;
      if (alive.current) setBusy(false);
    }
  }
  const pending = auth?.state === "pending", locked = busy || pending;
  function connected(result) {
    setConfigured(result.configured);
    setMode(result.mode || "");
    setProfile(result.profile || "");
    setStores(result.stores || []);
    setStoreId("");
    setPage(null);
    clearPreview();
    setNotice("saved");
  }
  (0, import_react2.useEffect)(() => {
    const abort = new AbortController();
    controller.current = abort;
    alive.current = true;
    running.current = true;
    setBusy(true);
    call({ action: "status" }, abort.signal).then(async (result) => {
      if (abort.signal.aborted) return;
      setConfigured(result.configured);
      setMode(result.mode || "");
      setProfile(result.profile || "");
      setReceipts(result.receipts || []);
      if (result.configured) {
        const listing = await call({ action: "list" }, abort.signal);
        if (!abort.signal.aborted) setStores(listing.stores);
      }
    }).catch((error2) => {
      if (!abort.signal.aborted) setError(error2.code || "STORE_FAILED");
    }).finally(() => {
      if (!abort.signal.aborted) {
        running.current = false;
        setBusy(false);
      }
    });
    return () => {
      alive.current = false;
      abort.abort();
      if (authorization.current) {
        void call({ action: "cancel-authorization", id: authorization.current }, AbortSignal.timeout(5e3)).catch(() => {
        });
        authorization.current = null;
      }
    };
  }, [call]);
  (0, import_react2.useEffect)(() => {
    if (!pending) return;
    const abort = new AbortController();
    let timer;
    async function poll() {
      let connecting = false;
      try {
        const result = await call({ action: "authorization", id: auth.id }, abort.signal);
        if (abort.signal.aborted) return;
        if (result.state === "pending") {
          setAuth((previous) => ({ ...previous, ...result }));
          timer = setTimeout(poll, auth.pollMs);
          return;
        }
        authorization.current = null;
        if (result.state === "authorized") {
          connecting = true;
          running.current = true;
          setBusy(true);
          const connection = await call({ action: "connect-cli", authorizationId: auth.id }, abort.signal);
          if (!abort.signal.aborted) {
            connected(connection);
            setAuth(null);
          }
        } else {
          setAuth(result);
          if (result.code) setError(result.code);
        }
      } catch (error2) {
        if (!abort.signal.aborted) {
          authorization.current = null;
          setAuth(null);
          setError(error2.code || "STORE_FAILED");
        }
      } finally {
        if (connecting && !abort.signal.aborted) {
          running.current = false;
          setBusy(false);
        }
      }
    }
    timer = setTimeout(poll, auth.pollMs);
    return () => {
      abort.abort();
      clearTimeout(timer);
    };
  }, [call, auth?.id, pending]);
  (0, import_react2.useEffect)(() => {
    if (proposal) confirmButton.current?.focus();
  }, [proposal]);
  const field = page?.fields.find((f) => f.id === fieldId);
  async function refresh() {
    const result = await request({ action: "list" });
    if (result) {
      setStores(result.stores);
      setConfigured(true);
      setStoreId(result.stores.some((s) => s.id === storeId) ? storeId : "");
      setPage(null);
      clearPreview();
    }
  }
  async function readPage() {
    clearPreview();
    setPage(null);
    const result = await request({ action: "inspect", storeId });
    if (result) {
      setPage(result.page);
      setFieldId("");
      setValue("");
    }
  }
  async function confirm() {
    const current = proposal;
    clearPreview();
    const result = await request({ action: "confirm", proposalId: current.id, confirmed: agreed });
    if (result) {
      setNotice("submitted");
      setPage(null);
      setReceipts((rows) => [...rows, result]);
    }
  }
  const amazon = stores.filter((s) => /亚马逊|amazon/i.test(s.platform));
  return /* @__PURE__ */ import_react2.default.createElement("div", { className: "olda-stores", "aria-busy": locked }, /* @__PURE__ */ import_react2.default.createElement("style", null, store_settings_default), /* @__PURE__ */ import_react2.default.createElement("h2", null, t("title")), /* @__PURE__ */ import_react2.default.createElement("p", null, t("intro")), /* @__PURE__ */ import_react2.default.createElement("section", null, /* @__PURE__ */ import_react2.default.createElement("h3", null, t("official")), /* @__PURE__ */ import_react2.default.createElement("p", { className: "olda-stores-muted" }, t("cliNote")), /* @__PURE__ */ import_react2.default.createElement("div", { className: "olda-stores-actions" }, /* @__PURE__ */ import_react2.default.createElement("button", { disabled: locked, onClick: async () => {
    const result = await request({ action: "connect-cli" });
    if (result) connected(result);
  } }, t("connectCli")), /* @__PURE__ */ import_react2.default.createElement("button", { disabled: locked, onClick: async () => {
    setPage(null);
    clearPreview();
    const result = await request({ action: "authorize" });
    if (result) {
      authorization.current = result.state === "pending" ? result.id : null;
      setAuth(result);
      if (result.code) setError(result.code);
    }
  } }, t("authorize")), /* @__PURE__ */ import_react2.default.createElement("button", { disabled: locked || !configured, onClick: refresh }, t("refresh")), /* @__PURE__ */ import_react2.default.createElement("button", { disabled: locked || !configured, onClick: () => setRemove(true) }, t("disconnect"))), /* @__PURE__ */ import_react2.default.createElement("p", { role: "status" }, busy ? t("busy") : t(configured ? "connected" : "unconfigured"), configured && mode === "cli" ? ` · ${t("cliAccount")}: ${profile}` : configured ? ` · ${t("apiMode")}` : ""), pending && /* @__PURE__ */ import_react2.default.createElement("div", { className: "olda-stores-confirm", "aria-live": "polite" }, /* @__PURE__ */ import_react2.default.createElement("p", null, t("authWaiting")), auth.url ? /* @__PURE__ */ import_react2.default.createElement("a", { href: auth.url, target: "_blank", rel: "noopener noreferrer" }, t("authOpen")) : /* @__PURE__ */ import_react2.default.createElement("p", null, t("authPreparing")), /* @__PURE__ */ import_react2.default.createElement("p", { className: "olda-stores-muted" }, t("authNote")), /* @__PURE__ */ import_react2.default.createElement("button", { disabled: busy, onClick: async () => {
    const result = await request({ action: "cancel-authorization", id: auth.id });
    if (result) {
      authorization.current = null;
      setAuth(null);
      setNotice("authCancelled");
    }
  } }, t("authCancel"))), /* @__PURE__ */ import_react2.default.createElement("details", null, /* @__PURE__ */ import_react2.default.createElement("summary", null, t("advanced")), /* @__PURE__ */ import_react2.default.createElement("form", { onSubmit: async (e) => {
    e.preventDefault();
    const secret = key;
    setKey("");
    setPage(null);
    clearPreview();
    const result = await request({ action: "connect", apiKey: secret });
    if (result) connected(result);
  } }, /* @__PURE__ */ import_react2.default.createElement("label", { htmlFor: "olda-store-key" }, t("key")), /* @__PURE__ */ import_react2.default.createElement("input", { id: "olda-store-key", type: "password", autoComplete: "off", spellCheck: false, value: key, onChange: (e) => setKey(e.target.value), placeholder: t("keyPlaceholder"), disabled: locked }), /* @__PURE__ */ import_react2.default.createElement("p", { className: "olda-stores-muted" }, t("keyNote")), /* @__PURE__ */ import_react2.default.createElement("button", { type: "submit", disabled: locked || !key.trim() }, t("connect")))), remove && /* @__PURE__ */ import_react2.default.createElement("div", { className: "olda-stores-confirm" }, /* @__PURE__ */ import_react2.default.createElement("p", null, t("disconnectAsk")), /* @__PURE__ */ import_react2.default.createElement("button", { disabled: locked, onClick: async () => {
    const result = await request({ action: "disconnect" });
    if (result) {
      setConfigured(false);
      setStores([]);
      setStoreId("");
      setPage(null);
      clearPreview();
      setRemove(false);
      setNotice("disconnected");
    }
  } }, t("disconnectConfirm")), /* @__PURE__ */ import_react2.default.createElement("button", { disabled: locked, onClick: () => setRemove(false) }, t("cancel")))), configured && /* @__PURE__ */ import_react2.default.createElement("section", null, /* @__PURE__ */ import_react2.default.createElement("label", { htmlFor: "olda-store-select" }, t("select")), /* @__PURE__ */ import_react2.default.createElement("select", { id: "olda-store-select", value: storeId, disabled: locked, onChange: (e) => {
    setStoreId(e.target.value);
    setPage(null);
    clearPreview();
  } }, /* @__PURE__ */ import_react2.default.createElement("option", { value: "" }, t("choose")), amazon.map((s) => /* @__PURE__ */ import_react2.default.createElement("option", { key: s.id, value: s.id }, s.name, " · ", s.id))), !amazon.length && /* @__PURE__ */ import_react2.default.createElement("p", null, t("empty")), /* @__PURE__ */ import_react2.default.createElement("div", { className: "olda-stores-actions" }, /* @__PURE__ */ import_react2.default.createElement("button", { disabled: !storeId || locked, onClick: async () => {
    clearPreview();
    setPage(null);
    const result = await request({ action: "open", storeId });
    if (result) setNotice(result.status);
  } }, t("open")), /* @__PURE__ */ import_react2.default.createElement("button", { disabled: !storeId || locked, onClick: readPage }, t("inspect"))), /* @__PURE__ */ import_react2.default.createElement("p", { className: "olda-stores-muted" }, t("pageNote"))), error && /* @__PURE__ */ import_react2.default.createElement("p", { className: "olda-stores-error", role: "alert" }, t(Object.hasOwn(storeLocales.en, error) ? error : "STORE_FAILED")), notice && /* @__PURE__ */ import_react2.default.createElement("p", { role: "status" }, t(notice)), page && /* @__PURE__ */ import_react2.default.createElement("section", null, /* @__PURE__ */ import_react2.default.createElement("h3", null, t("query")), /* @__PURE__ */ import_react2.default.createElement("p", null, page.title), /* @__PURE__ */ import_react2.default.createElement("p", { className: "olda-stores-url" }, page.url), /* @__PURE__ */ import_react2.default.createElement("pre", null, page.text), /* @__PURE__ */ import_react2.default.createElement("h3", null, t("fields")), !page.fields.length ? /* @__PURE__ */ import_react2.default.createElement("p", null, t("noFields")) : /* @__PURE__ */ import_react2.default.createElement(import_react2.default.Fragment, null, /* @__PURE__ */ import_react2.default.createElement("label", { htmlFor: "olda-store-field" }, t("field")), /* @__PURE__ */ import_react2.default.createElement("select", { id: "olda-store-field", value: fieldId, disabled: locked, onChange: (e) => {
    setFieldId(e.target.value);
    setValue("");
    clearPreview();
  } }, /* @__PURE__ */ import_react2.default.createElement("option", { value: "" }, t("choose")), page.fields.map((f) => /* @__PURE__ */ import_react2.default.createElement("option", { key: f.id, value: f.id }, kind(f.kind), " · ", f.label, " · ", f.context))), field && /* @__PURE__ */ import_react2.default.createElement(import_react2.default.Fragment, null, /* @__PURE__ */ import_react2.default.createElement("p", null, t("before"), ": ", field.value), /* @__PURE__ */ import_react2.default.createElement("label", { htmlFor: "olda-store-value" }, t("value")), field.kind === "status" ? /* @__PURE__ */ import_react2.default.createElement("select", { id: "olda-store-value", value: value2, disabled: locked, onChange: (e) => {
    setValue(e.target.value);
    clearPreview();
  } }, /* @__PURE__ */ import_react2.default.createElement("option", { value: "" }, t("choose")), field.options.map((o) => /* @__PURE__ */ import_react2.default.createElement("option", { key: o.value, value: o.value }, o.label))) : /* @__PURE__ */ import_react2.default.createElement("input", { id: "olda-store-value", value: value2, maxLength: 200, disabled: locked, onChange: (e) => {
    setValue(e.target.value);
    clearPreview();
  } }), /* @__PURE__ */ import_react2.default.createElement("button", { disabled: locked || !value2.trim(), onClick: async () => {
    const result = await request({ action: "prepare", storeId, fieldId, value: value2 });
    if (result) {
      setProposal(result);
      setAgreed(false);
    }
  } }, t("preview"))))), proposal && /* @__PURE__ */ import_react2.default.createElement("section", { className: "olda-stores-confirm", role: "region", "aria-label": t("confirmation") }, /* @__PURE__ */ import_react2.default.createElement("h3", null, t("confirmation")), /* @__PURE__ */ import_react2.default.createElement("dl", null, /* @__PURE__ */ import_react2.default.createElement("dt", null, t("select")), /* @__PURE__ */ import_react2.default.createElement("dd", null, proposal.store.name, " · ", proposal.store.id), /* @__PURE__ */ import_react2.default.createElement("dt", null, t("object")), /* @__PURE__ */ import_react2.default.createElement("dd", null, proposal.context), /* @__PURE__ */ import_react2.default.createElement("dt", null, t("fieldKind")), /* @__PURE__ */ import_react2.default.createElement("dd", null, kind(proposal.kind), " · ", proposal.label), /* @__PURE__ */ import_react2.default.createElement("dt", null, t("before")), /* @__PURE__ */ import_react2.default.createElement("dd", null, proposal.before), /* @__PURE__ */ import_react2.default.createElement("dt", null, t("after")), /* @__PURE__ */ import_react2.default.createElement("dd", null, proposal.after)), /* @__PURE__ */ import_react2.default.createElement("p", { className: "olda-stores-url" }, proposal.url), /* @__PURE__ */ import_react2.default.createElement("p", null, t("confirmExpiry"), ": ", new Date(proposal.expiresAt).toLocaleTimeString()), /* @__PURE__ */ import_react2.default.createElement("label", { className: "olda-stores-checkbox" }, /* @__PURE__ */ import_react2.default.createElement("input", { type: "checkbox", checked: agreed, onChange: (e) => setAgreed(e.target.checked) }), t("confirmLabel")), /* @__PURE__ */ import_react2.default.createElement("div", { className: "olda-stores-actions" }, /* @__PURE__ */ import_react2.default.createElement("button", { ref: confirmButton, disabled: locked || !agreed, onClick: confirm }, t("confirm")), /* @__PURE__ */ import_react2.default.createElement("button", { disabled: locked, onClick: async () => {
    const id = proposal.id;
    clearPreview();
    await request({ action: "cancel", proposalId: id });
  } }, t("cancel")))), /* @__PURE__ */ import_react2.default.createElement("section", null, /* @__PURE__ */ import_react2.default.createElement("h3", null, t("receipts")), !receipts.length ? /* @__PURE__ */ import_react2.default.createElement("p", null, t("noReceipts")) : receipts.slice().reverse().map((r) => /* @__PURE__ */ import_react2.default.createElement("article", { key: r.id }, /* @__PURE__ */ import_react2.default.createElement("p", null, r.store.name, " · ", kind(r.kind), " · ", r.at), /* @__PURE__ */ import_react2.default.createElement("p", null, r.context), /* @__PURE__ */ import_react2.default.createElement("p", null, r.before, " → ", r.after), /* @__PURE__ */ import_react2.default.createElement("p", null, t(r.status === "unknown" ? "unknown" : r.status === "not-submitted" ? "notSubmitted" : "submitted"))))), /* @__PURE__ */ import_react2.default.createElement("p", { className: "olda-stores-muted" }, t("accountNotice")));
}

// src/client-entry.jsx
var inject = ["slots", "locale", "connection", "layout"];
function apply(ctx) {
  const namespace = "local.erp", panel = "local-dsh-erp";
  ctx.effect(() => ctx.locale.register(namespace, localeDictionaries), "ERP: locale");
  const bound = ctx.locale.bind(namespace), t = createTranslator(bound), face = localeFace(ctx.locale), api = createApi(ctx.connection, RPC_NAMESPACE);
  const storeNamespace = "local.erp.store";
  ctx.effect(() => ctx.locale.register(storeNamespace, storeLocales), "ERP: store management locale");
  const callStore = (payload, signal) => api.call("store", payload, signal);
  ctx.slots.inject("settings.section", () => ctx.slots.register({ name: "settings.section", id: "olda-store-management", order: 35, locale: storeNamespace, label: () => ctx.locale.bind(storeNamespace)("nav"), inject: () => ({ call: callStore }) }, StoreSettings));
  function Main() {
    import_react3.default.useSyncExternalStore(face.subscribe, face.getSnapshot, face.getSnapshot);
    return /* @__PURE__ */ import_react3.default.createElement(ERPPage, { api, t });
  }
  function Icon({ size = 20 }) {
    return /* @__PURE__ */ import_react3.default.createElement("svg", { width: size, height: size, viewBox: "0 0 24 24", fill: "none", stroke: "currentColor", strokeWidth: "1.6", "aria-hidden": "true" }, /* @__PURE__ */ import_react3.default.createElement("path", { d: "m3 9 9-6 9 6v12H3ZM7 21V11h10v10M7 16h10" }));
  }
  ctx.slots.inject("main", () => ctx.slots.register({ name: "main", id: panel, key: panel, locale: namespace }, Main));
  ctx.slots.inject("sidebar.panellist", () => ctx.slots.register({ name: "sidebar.panellist", id: panel, order: 40, locale: namespace, label: () => bound("title") }, Icon));
}
return module.exports; }});
