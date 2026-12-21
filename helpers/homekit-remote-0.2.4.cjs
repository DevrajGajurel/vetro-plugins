"use strict";
var __defProp = Object.defineProperty;
var __getOwnPropDesc = Object.getOwnPropertyDescriptor;
var __getOwnPropNames = Object.getOwnPropertyNames;
var __hasOwnProp = Object.prototype.hasOwnProperty;
var __esm = (fn, res) => function __init() {
  return fn && (res = (0, fn[__getOwnPropNames(fn)[0]])(fn = 0)), res;
};
var __commonJS = (cb, mod) => function __require() {
  return mod || (0, cb[__getOwnPropNames(cb)[0]])((mod = { exports: {} }).exports, mod), mod.exports;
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
var __toCommonJS = (mod) => __copyProps(__defProp({}, "__esModule", { value: true }), mod);

// node_modules/tslib/tslib.es6.mjs
var tslib_es6_exports = {};
__export(tslib_es6_exports, {
  __addDisposableResource: () => __addDisposableResource,
  __assign: () => __assign,
  __asyncDelegator: () => __asyncDelegator,
  __asyncGenerator: () => __asyncGenerator,
  __asyncValues: () => __asyncValues,
  __await: () => __await,
  __awaiter: () => __awaiter,
  __classPrivateFieldGet: () => __classPrivateFieldGet,
  __classPrivateFieldIn: () => __classPrivateFieldIn,
  __classPrivateFieldSet: () => __classPrivateFieldSet,
  __createBinding: () => __createBinding,
  __decorate: () => __decorate,
  __disposeResources: () => __disposeResources,
  __esDecorate: () => __esDecorate,
  __exportStar: () => __exportStar,
  __extends: () => __extends,
  __generator: () => __generator,
  __importDefault: () => __importDefault,
  __importStar: () => __importStar,
  __makeTemplateObject: () => __makeTemplateObject,
  __metadata: () => __metadata,
  __param: () => __param,
  __propKey: () => __propKey,
  __read: () => __read,
  __rest: () => __rest,
  __rewriteRelativeImportExtension: () => __rewriteRelativeImportExtension,
  __runInitializers: () => __runInitializers,
  __setFunctionName: () => __setFunctionName,
  __spread: () => __spread,
  __spreadArray: () => __spreadArray,
  __spreadArrays: () => __spreadArrays,
  __values: () => __values,
  default: () => tslib_es6_default
});
function __extends(d, b) {
  if (typeof b !== "function" && b !== null)
    throw new TypeError("Class extends value " + String(b) + " is not a constructor or null");
  extendStatics(d, b);
  function __() {
    this.constructor = d;
  }
  d.prototype = b === null ? Object.create(b) : (__.prototype = b.prototype, new __());
}
function __rest(s, e) {
  var t = {};
  for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p) && e.indexOf(p) < 0)
    t[p] = s[p];
  if (s != null && typeof Object.getOwnPropertySymbols === "function")
    for (var i = 0, p = Object.getOwnPropertySymbols(s); i < p.length; i++) {
      if (e.indexOf(p[i]) < 0 && Object.prototype.propertyIsEnumerable.call(s, p[i]))
        t[p[i]] = s[p[i]];
    }
  return t;
}
function __decorate(decorators, target, key, desc) {
  var c = arguments.length, r = c < 3 ? target : desc === null ? desc = Object.getOwnPropertyDescriptor(target, key) : desc, d;
  if (typeof Reflect === "object" && typeof Reflect.decorate === "function") r = Reflect.decorate(decorators, target, key, desc);
  else for (var i = decorators.length - 1; i >= 0; i--) if (d = decorators[i]) r = (c < 3 ? d(r) : c > 3 ? d(target, key, r) : d(target, key)) || r;
  return c > 3 && r && Object.defineProperty(target, key, r), r;
}
function __param(paramIndex, decorator) {
  return function(target, key) {
    decorator(target, key, paramIndex);
  };
}
function __esDecorate(ctor, descriptorIn, decorators, contextIn, initializers, extraInitializers) {
  function accept(f) {
    if (f !== void 0 && typeof f !== "function") throw new TypeError("Function expected");
    return f;
  }
  var kind = contextIn.kind, key = kind === "getter" ? "get" : kind === "setter" ? "set" : "value";
  var target = !descriptorIn && ctor ? contextIn["static"] ? ctor : ctor.prototype : null;
  var descriptor = descriptorIn || (target ? Object.getOwnPropertyDescriptor(target, contextIn.name) : {});
  var _, done = false;
  for (var i = decorators.length - 1; i >= 0; i--) {
    var context = {};
    for (var p in contextIn) context[p] = p === "access" ? {} : contextIn[p];
    for (var p in contextIn.access) context.access[p] = contextIn.access[p];
    context.addInitializer = function(f) {
      if (done) throw new TypeError("Cannot add initializers after decoration has completed");
      extraInitializers.push(accept(f || null));
    };
    var result = (0, decorators[i])(kind === "accessor" ? { get: descriptor.get, set: descriptor.set } : descriptor[key], context);
    if (kind === "accessor") {
      if (result === void 0) continue;
      if (result === null || typeof result !== "object") throw new TypeError("Object expected");
      if (_ = accept(result.get)) descriptor.get = _;
      if (_ = accept(result.set)) descriptor.set = _;
      if (_ = accept(result.init)) initializers.unshift(_);
    } else if (_ = accept(result)) {
      if (kind === "field") initializers.unshift(_);
      else descriptor[key] = _;
    }
  }
  if (target) Object.defineProperty(target, contextIn.name, descriptor);
  done = true;
}
function __runInitializers(thisArg, initializers, value) {
  var useValue = arguments.length > 2;
  for (var i = 0; i < initializers.length; i++) {
    value = useValue ? initializers[i].call(thisArg, value) : initializers[i].call(thisArg);
  }
  return useValue ? value : void 0;
}
function __propKey(x) {
  return typeof x === "symbol" ? x : "".concat(x);
}
function __setFunctionName(f, name, prefix) {
  if (typeof name === "symbol") name = name.description ? "[".concat(name.description, "]") : "";
  return Object.defineProperty(f, "name", { configurable: true, value: prefix ? "".concat(prefix, " ", name) : name });
}
function __metadata(metadataKey, metadataValue) {
  if (typeof Reflect === "object" && typeof Reflect.metadata === "function") return Reflect.metadata(metadataKey, metadataValue);
}
function __awaiter(thisArg, _arguments, P, generator) {
  function adopt(value) {
    return value instanceof P ? value : new P(function(resolve) {
      resolve(value);
    });
  }
  return new (P || (P = Promise))(function(resolve, reject) {
    function fulfilled(value) {
      try {
        step(generator.next(value));
      } catch (e) {
        reject(e);
      }
    }
    function rejected(value) {
      try {
        step(generator["throw"](value));
      } catch (e) {
        reject(e);
      }
    }
    function step(result) {
      result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected);
    }
    step((generator = generator.apply(thisArg, _arguments || [])).next());
  });
}
function __generator(thisArg, body) {
  var _ = { label: 0, sent: function() {
    if (t[0] & 1) throw t[1];
    return t[1];
  }, trys: [], ops: [] }, f, y, t, g = Object.create((typeof Iterator === "function" ? Iterator : Object).prototype);
  return g.next = verb(0), g["throw"] = verb(1), g["return"] = verb(2), typeof Symbol === "function" && (g[Symbol.iterator] = function() {
    return this;
  }), g;
  function verb(n) {
    return function(v) {
      return step([n, v]);
    };
  }
  function step(op) {
    if (f) throw new TypeError("Generator is already executing.");
    while (g && (g = 0, op[0] && (_ = 0)), _) try {
      if (f = 1, y && (t = op[0] & 2 ? y["return"] : op[0] ? y["throw"] || ((t = y["return"]) && t.call(y), 0) : y.next) && !(t = t.call(y, op[1])).done) return t;
      if (y = 0, t) op = [op[0] & 2, t.value];
      switch (op[0]) {
        case 0:
        case 1:
          t = op;
          break;
        case 4:
          _.label++;
          return { value: op[1], done: false };
        case 5:
          _.label++;
          y = op[1];
          op = [0];
          continue;
        case 7:
          op = _.ops.pop();
          _.trys.pop();
          continue;
        default:
          if (!(t = _.trys, t = t.length > 0 && t[t.length - 1]) && (op[0] === 6 || op[0] === 2)) {
            _ = 0;
            continue;
          }
          if (op[0] === 3 && (!t || op[1] > t[0] && op[1] < t[3])) {
            _.label = op[1];
            break;
          }
          if (op[0] === 6 && _.label < t[1]) {
            _.label = t[1];
            t = op;
            break;
          }
          if (t && _.label < t[2]) {
            _.label = t[2];
            _.ops.push(op);
            break;
          }
          if (t[2]) _.ops.pop();
          _.trys.pop();
          continue;
      }
      op = body.call(thisArg, _);
    } catch (e) {
      op = [6, e];
      y = 0;
    } finally {
      f = t = 0;
    }
    if (op[0] & 5) throw op[1];
    return { value: op[0] ? op[1] : void 0, done: true };
  }
}
function __exportStar(m, o) {
  for (var p in m) if (p !== "default" && !Object.prototype.hasOwnProperty.call(o, p)) __createBinding(o, m, p);
}
function __values(o) {
  var s = typeof Symbol === "function" && Symbol.iterator, m = s && o[s], i = 0;
  if (m) return m.call(o);
  if (o && typeof o.length === "number") return {
    next: function() {
      if (o && i >= o.length) o = void 0;
      return { value: o && o[i++], done: !o };
    }
  };
  throw new TypeError(s ? "Object is not iterable." : "Symbol.iterator is not defined.");
}
function __read(o, n) {
  var m = typeof Symbol === "function" && o[Symbol.iterator];
  if (!m) return o;
  var i = m.call(o), r, ar = [], e;
  try {
    while ((n === void 0 || n-- > 0) && !(r = i.next()).done) ar.push(r.value);
  } catch (error) {
    e = { error };
  } finally {
    try {
      if (r && !r.done && (m = i["return"])) m.call(i);
    } finally {
      if (e) throw e.error;
    }
  }
  return ar;
}
function __spread() {
  for (var ar = [], i = 0; i < arguments.length; i++)
    ar = ar.concat(__read(arguments[i]));
  return ar;
}
function __spreadArrays() {
  for (var s = 0, i = 0, il = arguments.length; i < il; i++) s += arguments[i].length;
  for (var r = Array(s), k = 0, i = 0; i < il; i++)
    for (var a = arguments[i], j = 0, jl = a.length; j < jl; j++, k++)
      r[k] = a[j];
  return r;
}
function __spreadArray(to, from, pack) {
  if (pack || arguments.length === 2) for (var i = 0, l = from.length, ar; i < l; i++) {
    if (ar || !(i in from)) {
      if (!ar) ar = Array.prototype.slice.call(from, 0, i);
      ar[i] = from[i];
    }
  }
  return to.concat(ar || Array.prototype.slice.call(from));
}
function __await(v) {
  return this instanceof __await ? (this.v = v, this) : new __await(v);
}
function __asyncGenerator(thisArg, _arguments, generator) {
  if (!Symbol.asyncIterator) throw new TypeError("Symbol.asyncIterator is not defined.");
  var g = generator.apply(thisArg, _arguments || []), i, q = [];
  return i = Object.create((typeof AsyncIterator === "function" ? AsyncIterator : Object).prototype), verb("next"), verb("throw"), verb("return", awaitReturn), i[Symbol.asyncIterator] = function() {
    return this;
  }, i;
  function awaitReturn(f) {
    return function(v) {
      return Promise.resolve(v).then(f, reject);
    };
  }
  function verb(n, f) {
    if (g[n]) {
      i[n] = function(v) {
        return new Promise(function(a, b) {
          q.push([n, v, a, b]) > 1 || resume(n, v);
        });
      };
      if (f) i[n] = f(i[n]);
    }
  }
  function resume(n, v) {
    try {
      step(g[n](v));
    } catch (e) {
      settle(q[0][3], e);
    }
  }
  function step(r) {
    r.value instanceof __await ? Promise.resolve(r.value.v).then(fulfill, reject) : settle(q[0][2], r);
  }
  function fulfill(value) {
    resume("next", value);
  }
  function reject(value) {
    resume("throw", value);
  }
  function settle(f, v) {
    if (f(v), q.shift(), q.length) resume(q[0][0], q[0][1]);
  }
}
function __asyncDelegator(o) {
  var i, p;
  return i = {}, verb("next"), verb("throw", function(e) {
    throw e;
  }), verb("return"), i[Symbol.iterator] = function() {
    return this;
  }, i;
  function verb(n, f) {
    i[n] = o[n] ? function(v) {
      return (p = !p) ? { value: __await(o[n](v)), done: false } : f ? f(v) : v;
    } : f;
  }
}
function __asyncValues(o) {
  if (!Symbol.asyncIterator) throw new TypeError("Symbol.asyncIterator is not defined.");
  var m = o[Symbol.asyncIterator], i;
  return m ? m.call(o) : (o = typeof __values === "function" ? __values(o) : o[Symbol.iterator](), i = {}, verb("next"), verb("throw"), verb("return"), i[Symbol.asyncIterator] = function() {
    return this;
  }, i);
  function verb(n) {
    i[n] = o[n] && function(v) {
      return new Promise(function(resolve, reject) {
        v = o[n](v), settle(resolve, reject, v.done, v.value);
      });
    };
  }
  function settle(resolve, reject, d, v) {
    Promise.resolve(v).then(function(v2) {
      resolve({ value: v2, done: d });
    }, reject);
  }
}
function __makeTemplateObject(cooked, raw) {
  if (Object.defineProperty) {
    Object.defineProperty(cooked, "raw", { value: raw });
  } else {
    cooked.raw = raw;
  }
  return cooked;
}
function __importStar(mod) {
  if (mod && mod.__esModule) return mod;
  var result = {};
  if (mod != null) {
    for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
  }
  __setModuleDefault(result, mod);
  return result;
}
function __importDefault(mod) {
  return mod && mod.__esModule ? mod : { default: mod };
}
function __classPrivateFieldGet(receiver, state, kind, f) {
  if (kind === "a" && !f) throw new TypeError("Private accessor was defined without a getter");
  if (typeof state === "function" ? receiver !== state || !f : !state.has(receiver)) throw new TypeError("Cannot read private member from an object whose class did not declare it");
  return kind === "m" ? f : kind === "a" ? f.call(receiver) : f ? f.value : state.get(receiver);
}
function __classPrivateFieldSet(receiver, state, value, kind, f) {
  if (kind === "m") throw new TypeError("Private method is not writable");
  if (kind === "a" && !f) throw new TypeError("Private accessor was defined without a setter");
  if (typeof state === "function" ? receiver !== state || !f : !state.has(receiver)) throw new TypeError("Cannot write private member to an object whose class did not declare it");
  return kind === "a" ? f.call(receiver, value) : f ? f.value = value : state.set(receiver, value), value;
}
function __classPrivateFieldIn(state, receiver) {
  if (receiver === null || typeof receiver !== "object" && typeof receiver !== "function") throw new TypeError("Cannot use 'in' operator on non-object");
  return typeof state === "function" ? receiver === state : state.has(receiver);
}
function __addDisposableResource(env, value, async) {
  if (value !== null && value !== void 0) {
    if (typeof value !== "object" && typeof value !== "function") throw new TypeError("Object expected.");
    var dispose, inner;
    if (async) {
      if (!Symbol.asyncDispose) throw new TypeError("Symbol.asyncDispose is not defined.");
      dispose = value[Symbol.asyncDispose];
    }
    if (dispose === void 0) {
      if (!Symbol.dispose) throw new TypeError("Symbol.dispose is not defined.");
      dispose = value[Symbol.dispose];
      if (async) inner = dispose;
    }
    if (typeof dispose !== "function") throw new TypeError("Object not disposable.");
    if (inner) dispose = function() {
      try {
        inner.call(this);
      } catch (e) {
        return Promise.reject(e);
      }
    };
    env.stack.push({ value, dispose, async });
  } else if (async) {
    env.stack.push({ async: true });
  }
  return value;
}
function __disposeResources(env) {
  function fail(e) {
    env.error = env.hasError ? new _SuppressedError(e, env.error, "An error was suppressed during disposal.") : e;
    env.hasError = true;
  }
  var r, s = 0;
  function next() {
    while (r = env.stack.pop()) {
      try {
        if (!r.async && s === 1) return s = 0, env.stack.push(r), Promise.resolve().then(next);
        if (r.dispose) {
          var result = r.dispose.call(r.value);
          if (r.async) return s |= 2, Promise.resolve(result).then(next, function(e) {
            fail(e);
            return next();
          });
        } else s |= 1;
      } catch (e) {
        fail(e);
      }
    }
    if (s === 1) return env.hasError ? Promise.reject(env.error) : Promise.resolve();
    if (env.hasError) throw env.error;
  }
  return next();
}
function __rewriteRelativeImportExtension(path, preserveJsx, extraExtensions, ignoreCase) {
  if (typeof path === "string" && /^\.\.?\//.test(path)) {
    if (extraExtensions) {
      for (var extension in extraExtensions) {
        var suffix = path.slice(-extension.length);
        if (suffix === extension || ignoreCase && suffix.toLowerCase() === extension.toLowerCase()) {
          var output = extraExtensions[extension];
          return output === extension ? path : path.slice(0, -extension.length) + output;
        }
      }
    }
    return path.replace(/\.(tsx)$|((?:\.d)?)((?:\.[^./]+?)?)\.([cm]?)ts$/i, function(m, tsx, d, ext, cm) {
      return tsx ? preserveJsx ? ".jsx" : ".js" : d && (!ext || !cm) ? m : d + ext + "." + cm.toLowerCase() + "js";
    });
  }
  return path;
}
var extendStatics, __assign, __createBinding, __setModuleDefault, ownKeys, _SuppressedError, tslib_es6_default;
var init_tslib_es6 = __esm({
  "node_modules/tslib/tslib.es6.mjs"() {
    extendStatics = function(d, b) {
      extendStatics = Object.setPrototypeOf || { __proto__: [] } instanceof Array && function(d2, b2) {
        d2.__proto__ = b2;
      } || function(d2, b2) {
        for (var p in b2) if (Object.prototype.hasOwnProperty.call(b2, p)) d2[p] = b2[p];
      };
      return extendStatics(d, b);
    };
    __assign = function() {
      __assign = Object.assign || function __assign2(t) {
        for (var s, i = 1, n = arguments.length; i < n; i++) {
          s = arguments[i];
          for (var p in s) if (Object.prototype.hasOwnProperty.call(s, p)) t[p] = s[p];
        }
        return t;
      };
      return __assign.apply(this, arguments);
    };
    __createBinding = Object.create ? (function(o, m, k, k2) {
      if (k2 === void 0) k2 = k;
      var desc = Object.getOwnPropertyDescriptor(m, k);
      if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
        desc = { enumerable: true, get: function() {
          return m[k];
        } };
      }
      Object.defineProperty(o, k2, desc);
    }) : (function(o, m, k, k2) {
      if (k2 === void 0) k2 = k;
      o[k2] = m[k];
    });
    __setModuleDefault = Object.create ? (function(o, v) {
      Object.defineProperty(o, "default", { enumerable: true, value: v });
    }) : function(o, v) {
      o["default"] = v;
    };
    ownKeys = function(o) {
      ownKeys = Object.getOwnPropertyNames || function(o2) {
        var ar = [];
        for (var k in o2) if (Object.prototype.hasOwnProperty.call(o2, k)) ar[ar.length] = k;
        return ar;
      };
      return ownKeys(o);
    };
    _SuppressedError = typeof SuppressedError === "function" ? SuppressedError : function(error, suppressed, message) {
      var e = new Error(message);
      return e.name = "SuppressedError", e.error = error, e.suppressed = suppressed, e;
    };
    tslib_es6_default = {
      __extends,
      __assign,
      __rest,
      __decorate,
      __param,
      __esDecorate,
      __runInitializers,
      __propKey,
      __setFunctionName,
      __metadata,
      __awaiter,
      __generator,
      __createBinding,
      __exportStar,
      __values,
      __read,
      __spread,
      __spreadArrays,
      __spreadArray,
      __await,
      __asyncGenerator,
      __asyncDelegator,
      __asyncValues,
      __makeTemplateObject,
      __importStar,
      __importDefault,
      __classPrivateFieldGet,
      __classPrivateFieldSet,
      __classPrivateFieldIn,
      __addDisposableResource,
      __disposeResources,
      __rewriteRelativeImportExtension
    };
  }
});

// node_modules/ms/index.js
var require_ms = __commonJS({
  "node_modules/ms/index.js"(exports2, module2) {
    var s = 1e3;
    var m = s * 60;
    var h = m * 60;
    var d = h * 24;
    var w = d * 7;
    var y = d * 365.25;
    module2.exports = function(val, options) {
      options = options || {};
      var type = typeof val;
      if (type === "string" && val.length > 0) {
        return parse(val);
      } else if (type === "number" && isFinite(val)) {
        return options.long ? fmtLong(val) : fmtShort(val);
      }
      throw new Error(
        "val is not a non-empty string or a valid number. val=" + JSON.stringify(val)
      );
    };
    function parse(str) {
      str = String(str);
      if (str.length > 100) {
        return;
      }
      var match = /^(-?(?:\d+)?\.?\d+) *(milliseconds?|msecs?|ms|seconds?|secs?|s|minutes?|mins?|m|hours?|hrs?|h|days?|d|weeks?|w|years?|yrs?|y)?$/i.exec(
        str
      );
      if (!match) {
        return;
      }
      var n = parseFloat(match[1]);
      var type = (match[2] || "ms").toLowerCase();
      switch (type) {
        case "years":
        case "year":
        case "yrs":
        case "yr":
        case "y":
          return n * y;
        case "weeks":
        case "week":
        case "w":
          return n * w;
        case "days":
        case "day":
        case "d":
          return n * d;
        case "hours":
        case "hour":
        case "hrs":
        case "hr":
        case "h":
          return n * h;
        case "minutes":
        case "minute":
        case "mins":
        case "min":
        case "m":
          return n * m;
        case "seconds":
        case "second":
        case "secs":
        case "sec":
        case "s":
          return n * s;
        case "milliseconds":
        case "millisecond":
        case "msecs":
        case "msec":
        case "ms":
          return n;
        default:
          return void 0;
      }
    }
    function fmtShort(ms) {
      var msAbs = Math.abs(ms);
      if (msAbs >= d) {
        return Math.round(ms / d) + "d";
      }
      if (msAbs >= h) {
        return Math.round(ms / h) + "h";
      }
      if (msAbs >= m) {
        return Math.round(ms / m) + "m";
      }
      if (msAbs >= s) {
        return Math.round(ms / s) + "s";
      }
      return ms + "ms";
    }
    function fmtLong(ms) {
      var msAbs = Math.abs(ms);
      if (msAbs >= d) {
        return plural(ms, msAbs, d, "day");
      }
      if (msAbs >= h) {
        return plural(ms, msAbs, h, "hour");
      }
      if (msAbs >= m) {
        return plural(ms, msAbs, m, "minute");
      }
      if (msAbs >= s) {
        return plural(ms, msAbs, s, "second");
      }
      return ms + " ms";
    }
    function plural(ms, msAbs, n, name) {
      var isPlural = msAbs >= n * 1.5;
      return Math.round(ms / n) + " " + name + (isPlural ? "s" : "");
    }
  }
});

// node_modules/debug/src/common.js
var require_common = __commonJS({
  "node_modules/debug/src/common.js"(exports2, module2) {
    function setup(env) {
      createDebug.debug = createDebug;
      createDebug.default = createDebug;
      createDebug.coerce = coerce;
      createDebug.disable = disable;
      createDebug.enable = enable;
      createDebug.enabled = enabled;
      createDebug.humanize = require_ms();
      createDebug.destroy = destroy;
      Object.keys(env).forEach((key) => {
        createDebug[key] = env[key];
      });
      createDebug.names = [];
      createDebug.skips = [];
      createDebug.formatters = {};
      function selectColor(namespace) {
        let hash = 0;
        for (let i = 0; i < namespace.length; i++) {
          hash = (hash << 5) - hash + namespace.charCodeAt(i);
          hash |= 0;
        }
        return createDebug.colors[Math.abs(hash) % createDebug.colors.length];
      }
      createDebug.selectColor = selectColor;
      function createDebug(namespace) {
        let prevTime;
        let enableOverride = null;
        let namespacesCache;
        let enabledCache;
        function debug(...args) {
          if (!debug.enabled) {
            return;
          }
          const self2 = debug;
          const curr = Number(/* @__PURE__ */ new Date());
          const ms = curr - (prevTime || curr);
          self2.diff = ms;
          self2.prev = prevTime;
          self2.curr = curr;
          prevTime = curr;
          args[0] = createDebug.coerce(args[0]);
          if (typeof args[0] !== "string") {
            args.unshift("%O");
          }
          let index = 0;
          args[0] = args[0].replace(/%([a-zA-Z%])/g, (match, format) => {
            if (match === "%%") {
              return "%";
            }
            index++;
            const formatter = createDebug.formatters[format];
            if (typeof formatter === "function") {
              const val = args[index];
              match = formatter.call(self2, val);
              args.splice(index, 1);
              index--;
            }
            return match;
          });
          createDebug.formatArgs.call(self2, args);
          const logFn = self2.log || createDebug.log;
          logFn.apply(self2, args);
        }
        debug.namespace = namespace;
        debug.useColors = createDebug.useColors();
        debug.color = createDebug.selectColor(namespace);
        debug.extend = extend;
        debug.destroy = createDebug.destroy;
        Object.defineProperty(debug, "enabled", {
          enumerable: true,
          configurable: false,
          get: () => {
            if (enableOverride !== null) {
              return enableOverride;
            }
            if (namespacesCache !== createDebug.namespaces) {
              namespacesCache = createDebug.namespaces;
              enabledCache = createDebug.enabled(namespace);
            }
            return enabledCache;
          },
          set: (v) => {
            enableOverride = v;
          }
        });
        if (typeof createDebug.init === "function") {
          createDebug.init(debug);
        }
        return debug;
      }
      function extend(namespace, delimiter) {
        const newDebug = createDebug(this.namespace + (typeof delimiter === "undefined" ? ":" : delimiter) + namespace);
        newDebug.log = this.log;
        return newDebug;
      }
      function enable(namespaces) {
        createDebug.save(namespaces);
        createDebug.namespaces = namespaces;
        createDebug.names = [];
        createDebug.skips = [];
        const split = (typeof namespaces === "string" ? namespaces : "").trim().replace(/\s+/g, ",").split(",").filter(Boolean);
        for (const ns of split) {
          if (ns[0] === "-") {
            createDebug.skips.push(ns.slice(1));
          } else {
            createDebug.names.push(ns);
          }
        }
      }
      function matchesTemplate(search, template) {
        let searchIndex = 0;
        let templateIndex = 0;
        let starIndex = -1;
        let matchIndex = 0;
        while (searchIndex < search.length) {
          if (templateIndex < template.length && (template[templateIndex] === search[searchIndex] || template[templateIndex] === "*")) {
            if (template[templateIndex] === "*") {
              starIndex = templateIndex;
              matchIndex = searchIndex;
              templateIndex++;
            } else {
              searchIndex++;
              templateIndex++;
            }
          } else if (starIndex !== -1) {
            templateIndex = starIndex + 1;
            matchIndex++;
            searchIndex = matchIndex;
          } else {
            return false;
          }
        }
        while (templateIndex < template.length && template[templateIndex] === "*") {
          templateIndex++;
        }
        return templateIndex === template.length;
      }
      function disable() {
        const namespaces = [
          ...createDebug.names,
          ...createDebug.skips.map((namespace) => "-" + namespace)
        ].join(",");
        createDebug.enable("");
        return namespaces;
      }
      function enabled(name) {
        for (const skip of createDebug.skips) {
          if (matchesTemplate(name, skip)) {
            return false;
          }
        }
        for (const ns of createDebug.names) {
          if (matchesTemplate(name, ns)) {
            return true;
          }
        }
        return false;
      }
      function coerce(val) {
        if (val instanceof Error) {
          return val.stack || val.message;
        }
        return val;
      }
      function destroy() {
        console.warn("Instance method `debug.destroy()` is deprecated and no longer does anything. It will be removed in the next major version of `debug`.");
      }
      createDebug.enable(createDebug.load());
      return createDebug;
    }
    module2.exports = setup;
  }
});

// node_modules/debug/src/browser.js
var require_browser = __commonJS({
  "node_modules/debug/src/browser.js"(exports2, module2) {
    exports2.formatArgs = formatArgs;
    exports2.save = save;
    exports2.load = load;
    exports2.useColors = useColors;
    exports2.storage = localstorage();
    exports2.destroy = /* @__PURE__ */ (() => {
      let warned = false;
      return () => {
        if (!warned) {
          warned = true;
          console.warn("Instance method `debug.destroy()` is deprecated and no longer does anything. It will be removed in the next major version of `debug`.");
        }
      };
    })();
    exports2.colors = [
      "#0000CC",
      "#0000FF",
      "#0033CC",
      "#0033FF",
      "#0066CC",
      "#0066FF",
      "#0099CC",
      "#0099FF",
      "#00CC00",
      "#00CC33",
      "#00CC66",
      "#00CC99",
      "#00CCCC",
      "#00CCFF",
      "#3300CC",
      "#3300FF",
      "#3333CC",
      "#3333FF",
      "#3366CC",
      "#3366FF",
      "#3399CC",
      "#3399FF",
      "#33CC00",
      "#33CC33",
      "#33CC66",
      "#33CC99",
      "#33CCCC",
      "#33CCFF",
      "#6600CC",
      "#6600FF",
      "#6633CC",
      "#6633FF",
      "#66CC00",
      "#66CC33",
      "#9900CC",
      "#9900FF",
      "#9933CC",
      "#9933FF",
      "#99CC00",
      "#99CC33",
      "#CC0000",
      "#CC0033",
      "#CC0066",
      "#CC0099",
      "#CC00CC",
      "#CC00FF",
      "#CC3300",
      "#CC3333",
      "#CC3366",
      "#CC3399",
      "#CC33CC",
      "#CC33FF",
      "#CC6600",
      "#CC6633",
      "#CC9900",
      "#CC9933",
      "#CCCC00",
      "#CCCC33",
      "#FF0000",
      "#FF0033",
      "#FF0066",
      "#FF0099",
      "#FF00CC",
      "#FF00FF",
      "#FF3300",
      "#FF3333",
      "#FF3366",
      "#FF3399",
      "#FF33CC",
      "#FF33FF",
      "#FF6600",
      "#FF6633",
      "#FF9900",
      "#FF9933",
      "#FFCC00",
      "#FFCC33"
    ];
    function useColors() {
      if (typeof window !== "undefined" && window.process && (window.process.type === "renderer" || window.process.__nwjs)) {
        return true;
      }
      if (typeof navigator !== "undefined" && navigator.userAgent && navigator.userAgent.toLowerCase().match(/(edge|trident)\/(\d+)/)) {
        return false;
      }
      let m;
      return typeof document !== "undefined" && document.documentElement && document.documentElement.style && document.documentElement.style.WebkitAppearance || // Is firebug? http://stackoverflow.com/a/398120/376773
      typeof window !== "undefined" && window.console && (window.console.firebug || window.console.exception && window.console.table) || // Is firefox >= v31?
      // https://developer.mozilla.org/en-US/docs/Tools/Web_Console#Styling_messages
      typeof navigator !== "undefined" && navigator.userAgent && (m = navigator.userAgent.toLowerCase().match(/firefox\/(\d+)/)) && parseInt(m[1], 10) >= 31 || // Double check webkit in userAgent just in case we are in a worker
      typeof navigator !== "undefined" && navigator.userAgent && navigator.userAgent.toLowerCase().match(/applewebkit\/(\d+)/);
    }
    function formatArgs(args) {
      args[0] = (this.useColors ? "%c" : "") + this.namespace + (this.useColors ? " %c" : " ") + args[0] + (this.useColors ? "%c " : " ") + "+" + module2.exports.humanize(this.diff);
      if (!this.useColors) {
        return;
      }
      const c = "color: " + this.color;
      args.splice(1, 0, c, "color: inherit");
      let index = 0;
      let lastC = 0;
      args[0].replace(/%[a-zA-Z%]/g, (match) => {
        if (match === "%%") {
          return;
        }
        index++;
        if (match === "%c") {
          lastC = index;
        }
      });
      args.splice(lastC, 0, c);
    }
    exports2.log = console.debug || console.log || (() => {
    });
    function save(namespaces) {
      try {
        if (namespaces) {
          exports2.storage.setItem("debug", namespaces);
        } else {
          exports2.storage.removeItem("debug");
        }
      } catch (error) {
      }
    }
    function load() {
      let r;
      try {
        r = exports2.storage.getItem("debug") || exports2.storage.getItem("DEBUG");
      } catch (error) {
      }
      if (!r && typeof process !== "undefined" && "env" in process) {
        r = process.env.DEBUG;
      }
      return r;
    }
    function localstorage() {
      try {
        return localStorage;
      } catch (error) {
      }
    }
    module2.exports = require_common()(exports2);
    var { formatters } = module2.exports;
    formatters.j = function(v) {
      try {
        return JSON.stringify(v);
      } catch (error) {
        return "[UnexpectedJSONParseError]: " + error.message;
      }
    };
  }
});

// node_modules/has-flag/index.js
var require_has_flag = __commonJS({
  "node_modules/has-flag/index.js"(exports2, module2) {
    "use strict";
    module2.exports = (flag, argv = process.argv) => {
      const prefix = flag.startsWith("-") ? "" : flag.length === 1 ? "-" : "--";
      const position = argv.indexOf(prefix + flag);
      const terminatorPosition = argv.indexOf("--");
      return position !== -1 && (terminatorPosition === -1 || position < terminatorPosition);
    };
  }
});

// node_modules/supports-color/index.js
var require_supports_color = __commonJS({
  "node_modules/supports-color/index.js"(exports2, module2) {
    "use strict";
    var os = require("os");
    var tty = require("tty");
    var hasFlag = require_has_flag();
    var { env } = process;
    var forceColor;
    if (hasFlag("no-color") || hasFlag("no-colors") || hasFlag("color=false") || hasFlag("color=never")) {
      forceColor = 0;
    } else if (hasFlag("color") || hasFlag("colors") || hasFlag("color=true") || hasFlag("color=always")) {
      forceColor = 1;
    }
    if ("FORCE_COLOR" in env) {
      if (env.FORCE_COLOR === "true") {
        forceColor = 1;
      } else if (env.FORCE_COLOR === "false") {
        forceColor = 0;
      } else {
        forceColor = env.FORCE_COLOR.length === 0 ? 1 : Math.min(parseInt(env.FORCE_COLOR, 10), 3);
      }
    }
    function translateLevel(level) {
      if (level === 0) {
        return false;
      }
      return {
        level,
        hasBasic: true,
        has256: level >= 2,
        has16m: level >= 3
      };
    }
    function supportsColor(haveStream, streamIsTTY) {
      if (forceColor === 0) {
        return 0;
      }
      if (hasFlag("color=16m") || hasFlag("color=full") || hasFlag("color=truecolor")) {
        return 3;
      }
      if (hasFlag("color=256")) {
        return 2;
      }
      if (haveStream && !streamIsTTY && forceColor === void 0) {
        return 0;
      }
      const min = forceColor || 0;
      if (env.TERM === "dumb") {
        return min;
      }
      if (process.platform === "win32") {
        const osRelease = os.release().split(".");
        if (Number(osRelease[0]) >= 10 && Number(osRelease[2]) >= 10586) {
          return Number(osRelease[2]) >= 14931 ? 3 : 2;
        }
        return 1;
      }
      if ("CI" in env) {
        if (["TRAVIS", "CIRCLECI", "APPVEYOR", "GITLAB_CI", "GITHUB_ACTIONS", "BUILDKITE"].some((sign) => sign in env) || env.CI_NAME === "codeship") {
          return 1;
        }
        return min;
      }
      if ("TEAMCITY_VERSION" in env) {
        return /^(9\.(0*[1-9]\d*)\.|\d{2,}\.)/.test(env.TEAMCITY_VERSION) ? 1 : 0;
      }
      if (env.COLORTERM === "truecolor") {
        return 3;
      }
      if ("TERM_PROGRAM" in env) {
        const version = parseInt((env.TERM_PROGRAM_VERSION || "").split(".")[0], 10);
        switch (env.TERM_PROGRAM) {
          case "iTerm.app":
            return version >= 3 ? 3 : 2;
          case "Apple_Terminal":
            return 2;
        }
      }
      if (/-256(color)?$/i.test(env.TERM)) {
        return 2;
      }
      if (/^screen|^xterm|^vt100|^vt220|^rxvt|color|ansi|cygwin|linux/i.test(env.TERM)) {
        return 1;
      }
      if ("COLORTERM" in env) {
        return 1;
      }
      return min;
    }
    function getSupportLevel(stream) {
      const level = supportsColor(stream, stream && stream.isTTY);
      return translateLevel(level);
    }
    module2.exports = {
      supportsColor: getSupportLevel,
      stdout: translateLevel(supportsColor(true, tty.isatty(1))),
      stderr: translateLevel(supportsColor(true, tty.isatty(2)))
    };
  }
});

// node_modules/debug/src/node.js
var require_node = __commonJS({
  "node_modules/debug/src/node.js"(exports2, module2) {
    var tty = require("tty");
    var util = require("util");
    exports2.init = init;
    exports2.log = log;
    exports2.formatArgs = formatArgs;
    exports2.save = save;
    exports2.load = load;
    exports2.useColors = useColors;
    exports2.destroy = util.deprecate(
      () => {
      },
      "Instance method `debug.destroy()` is deprecated and no longer does anything. It will be removed in the next major version of `debug`."
    );
    exports2.colors = [6, 2, 3, 4, 5, 1];
    try {
      const supportsColor = require_supports_color();
      if (supportsColor && (supportsColor.stderr || supportsColor).level >= 2) {
        exports2.colors = [
          20,
          21,
          26,
          27,
          32,
          33,
          38,
          39,
          40,
          41,
          42,
          43,
          44,
          45,
          56,
          57,
          62,
          63,
          68,
          69,
          74,
          75,
          76,
          77,
          78,
          79,
          80,
          81,
          92,
          93,
          98,
          99,
          112,
          113,
          128,
          129,
          134,
          135,
          148,
          149,
          160,
          161,
          162,
          163,
          164,
          165,
          166,
          167,
          168,
          169,
          170,
          171,
          172,
          173,
          178,
          179,
          184,
          185,
          196,
          197,
          198,
          199,
          200,
          201,
          202,
          203,
          204,
          205,
          206,
          207,
          208,
          209,
          214,
          215,
          220,
          221
        ];
      }
    } catch (error) {
    }
    exports2.inspectOpts = Object.keys(process.env).filter((key) => {
      return /^debug_/i.test(key);
    }).reduce((obj, key) => {
      const prop = key.substring(6).toLowerCase().replace(/_([a-z])/g, (_, k) => {
        return k.toUpperCase();
      });
      let val = process.env[key];
      if (/^(yes|on|true|enabled)$/i.test(val)) {
        val = true;
      } else if (/^(no|off|false|disabled)$/i.test(val)) {
        val = false;
      } else if (val === "null") {
        val = null;
      } else {
        val = Number(val);
      }
      obj[prop] = val;
      return obj;
    }, {});
    function useColors() {
      return "colors" in exports2.inspectOpts ? Boolean(exports2.inspectOpts.colors) : tty.isatty(process.stderr.fd);
    }
    function formatArgs(args) {
      const { namespace: name, useColors: useColors2 } = this;
      if (useColors2) {
        const c = this.color;
        const colorCode = "\x1B[3" + (c < 8 ? c : "8;5;" + c);
        const prefix = `  ${colorCode};1m${name} \x1B[0m`;
        args[0] = prefix + args[0].split("\n").join("\n" + prefix);
        args.push(colorCode + "m+" + module2.exports.humanize(this.diff) + "\x1B[0m");
      } else {
        args[0] = getDate() + name + " " + args[0];
      }
    }
    function getDate() {
      if (exports2.inspectOpts.hideDate) {
        return "";
      }
      return (/* @__PURE__ */ new Date()).toISOString() + " ";
    }
    function log(...args) {
      return process.stderr.write(util.formatWithOptions(exports2.inspectOpts, ...args) + "\n");
    }
    function save(namespaces) {
      if (namespaces) {
        process.env.DEBUG = namespaces;
      } else {
        delete process.env.DEBUG;
      }
    }
    function load() {
      return process.env.DEBUG;
    }
    function init(debug) {
      debug.inspectOpts = {};
      const keys2 = Object.keys(exports2.inspectOpts);
      for (let i = 0; i < keys2.length; i++) {
        debug.inspectOpts[keys2[i]] = exports2.inspectOpts[keys2[i]];
      }
    }
    module2.exports = require_common()(exports2);
    var { formatters } = module2.exports;
    formatters.o = function(v) {
      this.inspectOpts.colors = this.useColors;
      return util.inspect(v, this.inspectOpts).split("\n").map((str) => str.trim()).join(" ");
    };
    formatters.O = function(v) {
      this.inspectOpts.colors = this.useColors;
      return util.inspect(v, this.inspectOpts);
    };
  }
});

// node_modules/debug/src/index.js
var require_src = __commonJS({
  "node_modules/debug/src/index.js"(exports2, module2) {
    if (typeof process === "undefined" || process.type === "renderer" || process.browser === true || process.__nwjs) {
      module2.exports = require_browser();
    } else {
      module2.exports = require_node();
    }
  }
});

// node_modules/fast-srp-hap/jsbn/jsbn.js
var require_jsbn = __commonJS({
  "node_modules/fast-srp-hap/jsbn/jsbn.js"(exports2, module2) {
    var crypt = require("crypto");
    var dbits;
    var canary = 244837814094590;
    var j_lm = (canary & 16777215) == 15715070;
    function BigInteger(a, b) {
      if (a != null) {
        if ("number" == typeof a) {
          this.fromNumber(a, b);
        } else if (Buffer.isBuffer(a)) {
          this.fromBuffer(a);
        } else if (b == null && "string" != typeof a) {
          this.fromByteArray(a);
        } else {
          this.fromString(a, b);
        }
      }
    }
    function nbi() {
      return new BigInteger(null);
    }
    function am3(i, x, w, j, c, n) {
      var xl = x & 16383, xh = x >> 14;
      while (--n >= 0) {
        var l = this[i] & 16383;
        var h = this[i++] >> 14;
        var m = xh * l + h * xl;
        l = xl * l + ((m & 16383) << 14) + w[j] + c;
        c = (l >> 28) + (m >> 14) + xh * h;
        w[j++] = l & 268435455;
      }
      return c;
    }
    BigInteger.prototype.am = am3;
    dbits = 28;
    BigInteger.prototype.DB = dbits;
    BigInteger.prototype.DM = (1 << dbits) - 1;
    BigInteger.prototype.DV = 1 << dbits;
    var BI_FP = 52;
    BigInteger.prototype.FV = Math.pow(2, BI_FP);
    BigInteger.prototype.F1 = BI_FP - dbits;
    BigInteger.prototype.F2 = 2 * dbits - BI_FP;
    var BI_RM = "0123456789abcdefghijklmnopqrstuvwxyz";
    var BI_RC = new Array();
    var rr;
    var vv;
    rr = "0".charCodeAt(0);
    for (vv = 0; vv <= 9; ++vv) BI_RC[rr++] = vv;
    rr = "a".charCodeAt(0);
    for (vv = 10; vv < 36; ++vv) BI_RC[rr++] = vv;
    rr = "A".charCodeAt(0);
    for (vv = 10; vv < 36; ++vv) BI_RC[rr++] = vv;
    function int2char(n) {
      return BI_RM.charAt(n);
    }
    function intAt(s, i) {
      var c = BI_RC[s.charCodeAt(i)];
      return c == null ? -1 : c;
    }
    function bnpCopyTo(r) {
      for (var i = this.t - 1; i >= 0; --i) r[i] = this[i];
      r.t = this.t;
      r.s = this.s;
    }
    function bnpFromInt(x) {
      this.t = 1;
      this.s = x < 0 ? -1 : 0;
      if (x > 0) this[0] = x;
      else if (x < -1) this[0] = x + DV;
      else this.t = 0;
    }
    function nbv(i) {
      var r = nbi();
      r.fromInt(i);
      return r;
    }
    function bnpFromString(data, radix, unsigned) {
      var k;
      switch (radix) {
        case 2:
          k = 1;
          break;
        case 4:
          k = 2;
          break;
        case 8:
          k = 3;
          break;
        case 16:
          k = 4;
          break;
        case 32:
          k = 5;
          break;
        case 256:
          k = 8;
          break;
        default:
          this.fromRadix(data, radix);
          return;
      }
      this.t = 0;
      this.s = 0;
      var i = data.length;
      var mi = false;
      var sh = 0;
      while (--i >= 0) {
        var x = k == 8 ? data[i] & 255 : intAt(data, i);
        if (x < 0) {
          if (data.charAt(i) == "-") mi = true;
          continue;
        }
        mi = false;
        if (sh === 0)
          this[this.t++] = x;
        else if (sh + k > this.DB) {
          this[this.t - 1] |= (x & (1 << this.DB - sh) - 1) << sh;
          this[this.t++] = x >> this.DB - sh;
        } else
          this[this.t - 1] |= x << sh;
        sh += k;
        if (sh >= this.DB) sh -= this.DB;
      }
      if (!unsigned && k == 8 && (data[0] & 128) != 0) {
        this.s = -1;
        if (sh > 0) this[this.t - 1] |= (1 << this.DB - sh) - 1 << sh;
      }
      this.clamp();
      if (mi) BigInteger.ZERO.subTo(this, this);
    }
    function bnpFromByteArray(a, unsigned) {
      this.fromString(a, 256, unsigned);
    }
    function bnpFromBuffer(a) {
      this.fromString(a, 256, true);
    }
    function bnpClamp() {
      var c = this.s & this.DM;
      while (this.t > 0 && this[this.t - 1] == c) --this.t;
    }
    function bnToString(b) {
      if (this.s < 0) return "-" + this.negate().toString(b);
      var k;
      if (b == 16) k = 4;
      else if (b == 8) k = 3;
      else if (b == 2) k = 1;
      else if (b == 32) k = 5;
      else if (b == 4) k = 2;
      else return this.toRadix(b);
      var km = (1 << k) - 1, d, m = false, r = "", i = this.t;
      var p = this.DB - i * this.DB % k;
      if (i-- > 0) {
        if (p < this.DB && (d = this[i] >> p) > 0) {
          m = true;
          r = int2char(d);
        }
        while (i >= 0) {
          if (p < k) {
            d = (this[i] & (1 << p) - 1) << k - p;
            d |= this[--i] >> (p += this.DB - k);
          } else {
            d = this[i] >> (p -= k) & km;
            if (p <= 0) {
              p += this.DB;
              --i;
            }
          }
          if (d > 0) m = true;
          if (m) r += int2char(d);
        }
      }
      if (b == 16 && r.length % 2 != 0)
        r = "0" + r;
      return m ? r : "0";
    }
    function bnNegate() {
      var r = nbi();
      BigInteger.ZERO.subTo(this, r);
      return r;
    }
    function bnAbs() {
      return this.s < 0 ? this.negate() : this;
    }
    function bnCompareTo(a) {
      var r = this.s - a.s;
      if (r != 0) return r;
      var i = this.t;
      r = i - a.t;
      if (r != 0) return this.s < 0 ? -r : r;
      while (--i >= 0) if ((r = this[i] - a[i]) != 0) return r;
      return 0;
    }
    function bnEqual(a) {
      console.log(this.compareTo(a));
      return this.compareTo(a) == 0 ? true : false;
    }
    function bnGreater(a) {
      return this.compareTo(a) > 0 ? true : false;
    }
    function bnGreaterOrEqual(a) {
      return this.compareTo(a) >= 0 ? true : false;
    }
    function bnLesser(a) {
      return this.compareTo(a) < 0 ? true : false;
    }
    function bnLesserOrEqual(a) {
      return this.compareTo(a) <= 0 ? true : false;
    }
    function nbits(x) {
      var r = 1, t;
      if ((t = x >>> 16) != 0) {
        x = t;
        r += 16;
      }
      if ((t = x >> 8) != 0) {
        x = t;
        r += 8;
      }
      if ((t = x >> 4) != 0) {
        x = t;
        r += 4;
      }
      if ((t = x >> 2) != 0) {
        x = t;
        r += 2;
      }
      if ((t = x >> 1) != 0) {
        x = t;
        r += 1;
      }
      return r;
    }
    function bnBitLength() {
      if (this.t <= 0) return 0;
      return this.DB * (this.t - 1) + nbits(this[this.t - 1] ^ this.s & this.DM);
    }
    function bnpDLShiftTo(n, r) {
      var i;
      for (i = this.t - 1; i >= 0; --i) r[i + n] = this[i];
      for (i = n - 1; i >= 0; --i) r[i] = 0;
      r.t = this.t + n;
      r.s = this.s;
    }
    function bnpDRShiftTo(n, r) {
      for (var i = n; i < this.t; ++i) r[i - n] = this[i];
      r.t = Math.max(this.t - n, 0);
      r.s = this.s;
    }
    function bnpLShiftTo(n, r) {
      var bs = n % this.DB;
      var cbs = this.DB - bs;
      var bm = (1 << cbs) - 1;
      var ds = Math.floor(n / this.DB), c = this.s << bs & this.DM, i;
      for (i = this.t - 1; i >= 0; --i) {
        r[i + ds + 1] = this[i] >> cbs | c;
        c = (this[i] & bm) << bs;
      }
      for (i = ds - 1; i >= 0; --i) r[i] = 0;
      r[ds] = c;
      r.t = this.t + ds + 1;
      r.s = this.s;
      r.clamp();
    }
    function bnpRShiftTo(n, r) {
      r.s = this.s;
      var ds = Math.floor(n / this.DB);
      if (ds >= this.t) {
        r.t = 0;
        return;
      }
      var bs = n % this.DB;
      var cbs = this.DB - bs;
      var bm = (1 << bs) - 1;
      r[0] = this[ds] >> bs;
      for (var i = ds + 1; i < this.t; ++i) {
        r[i - ds - 1] |= (this[i] & bm) << cbs;
        r[i - ds] = this[i] >> bs;
      }
      if (bs > 0) r[this.t - ds - 1] |= (this.s & bm) << cbs;
      r.t = this.t - ds;
      r.clamp();
    }
    function bnpSubTo(a, r) {
      var i = 0, c = 0, m = Math.min(a.t, this.t);
      while (i < m) {
        c += this[i] - a[i];
        r[i++] = c & this.DM;
        c >>= this.DB;
      }
      if (a.t < this.t) {
        c -= a.s;
        while (i < this.t) {
          c += this[i];
          r[i++] = c & this.DM;
          c >>= this.DB;
        }
        c += this.s;
      } else {
        c += this.s;
        while (i < a.t) {
          c -= a[i];
          r[i++] = c & this.DM;
          c >>= this.DB;
        }
        c -= a.s;
      }
      r.s = c < 0 ? -1 : 0;
      if (c < -1) r[i++] = this.DV + c;
      else if (c > 0) r[i++] = c;
      r.t = i;
      r.clamp();
    }
    function bnpMultiplyTo(a, r) {
      var x = this.abs(), y = a.abs();
      var i = x.t;
      r.t = i + y.t;
      while (--i >= 0) r[i] = 0;
      for (i = 0; i < y.t; ++i) r[i + x.t] = x.am(0, y[i], r, i, 0, x.t);
      r.s = 0;
      r.clamp();
      if (this.s != a.s) BigInteger.ZERO.subTo(r, r);
    }
    function bnpSquareTo(r) {
      var x = this.abs();
      var i = r.t = 2 * x.t;
      while (--i >= 0) r[i] = 0;
      for (i = 0; i < x.t - 1; ++i) {
        var c = x.am(i, x[i], r, 2 * i, 0, 1);
        if ((r[i + x.t] += x.am(i + 1, 2 * x[i], r, 2 * i + 1, c, x.t - i - 1)) >= x.DV) {
          r[i + x.t] -= x.DV;
          r[i + x.t + 1] = 1;
        }
      }
      if (r.t > 0) r[r.t - 1] += x.am(i, x[i], r, 2 * i, 0, 1);
      r.s = 0;
      r.clamp();
    }
    function bnpDivRemTo(m, q, r) {
      var pm = m.abs();
      if (pm.t <= 0) return;
      var pt = this.abs();
      if (pt.t < pm.t) {
        if (q != null) q.fromInt(0);
        if (r != null) this.copyTo(r);
        return;
      }
      if (r == null) r = nbi();
      var y = nbi(), ts = this.s, ms = m.s;
      var nsh = this.DB - nbits(pm[pm.t - 1]);
      if (nsh > 0) {
        pm.lShiftTo(nsh, y);
        pt.lShiftTo(nsh, r);
      } else {
        pm.copyTo(y);
        pt.copyTo(r);
      }
      var ys = y.t;
      var y0 = y[ys - 1];
      if (y0 === 0) return;
      var yt = y0 * (1 << this.F1) + (ys > 1 ? y[ys - 2] >> this.F2 : 0);
      var d1 = this.FV / yt, d2 = (1 << this.F1) / yt, e = 1 << this.F2;
      var i = r.t, j = i - ys, t = q == null ? nbi() : q;
      y.dlShiftTo(j, t);
      if (r.compareTo(t) >= 0) {
        r[r.t++] = 1;
        r.subTo(t, r);
      }
      BigInteger.ONE.dlShiftTo(ys, t);
      t.subTo(y, y);
      while (y.t < ys) y[y.t++] = 0;
      while (--j >= 0) {
        var qd = r[--i] == y0 ? this.DM : Math.floor(r[i] * d1 + (r[i - 1] + e) * d2);
        if ((r[i] += y.am(0, qd, r, j, 0, ys)) < qd) {
          y.dlShiftTo(j, t);
          r.subTo(t, r);
          while (r[i] < --qd) r.subTo(t, r);
        }
      }
      if (q != null) {
        r.drShiftTo(ys, q);
        if (ts != ms) BigInteger.ZERO.subTo(q, q);
      }
      r.t = ys;
      r.clamp();
      if (nsh > 0) r.rShiftTo(nsh, r);
      if (ts < 0) BigInteger.ZERO.subTo(r, r);
    }
    function bnMod(a) {
      var r = nbi();
      this.abs().divRemTo(a, null, r);
      if (this.s < 0 && r.compareTo(BigInteger.ZERO) > 0) a.subTo(r, r);
      return r;
    }
    function Classic(m) {
      this.m = m;
    }
    function cConvert(x) {
      if (x.s < 0 || x.compareTo(this.m) >= 0) return x.mod(this.m);
      else return x;
    }
    function cRevert(x) {
      return x;
    }
    function cReduce(x) {
      x.divRemTo(this.m, null, x);
    }
    function cMulTo(x, y, r) {
      x.multiplyTo(y, r);
      this.reduce(r);
    }
    function cSqrTo(x, r) {
      x.squareTo(r);
      this.reduce(r);
    }
    Classic.prototype.convert = cConvert;
    Classic.prototype.revert = cRevert;
    Classic.prototype.reduce = cReduce;
    Classic.prototype.mulTo = cMulTo;
    Classic.prototype.sqrTo = cSqrTo;
    function bnpInvDigit() {
      if (this.t < 1) return 0;
      var x = this[0];
      if ((x & 1) === 0) return 0;
      var y = x & 3;
      y = y * (2 - (x & 15) * y) & 15;
      y = y * (2 - (x & 255) * y) & 255;
      y = y * (2 - ((x & 65535) * y & 65535)) & 65535;
      y = y * (2 - x * y % this.DV) % this.DV;
      return y > 0 ? this.DV - y : -y;
    }
    function Montgomery(m) {
      this.m = m;
      this.mp = m.invDigit();
      this.mpl = this.mp & 32767;
      this.mph = this.mp >> 15;
      this.um = (1 << m.DB - 15) - 1;
      this.mt2 = 2 * m.t;
    }
    function montConvert(x) {
      var r = nbi();
      x.abs().dlShiftTo(this.m.t, r);
      r.divRemTo(this.m, null, r);
      if (x.s < 0 && r.compareTo(BigInteger.ZERO) > 0) this.m.subTo(r, r);
      return r;
    }
    function montRevert(x) {
      var r = nbi();
      x.copyTo(r);
      this.reduce(r);
      return r;
    }
    function montReduce(x) {
      while (x.t <= this.mt2)
        x[x.t++] = 0;
      for (var i = 0; i < this.m.t; ++i) {
        var j = x[i] & 32767;
        var u0 = j * this.mpl + ((j * this.mph + (x[i] >> 15) * this.mpl & this.um) << 15) & x.DM;
        j = i + this.m.t;
        x[j] += this.m.am(0, u0, x, i, 0, this.m.t);
        while (x[j] >= x.DV) {
          x[j] -= x.DV;
          x[++j]++;
        }
      }
      x.clamp();
      x.drShiftTo(this.m.t, x);
      if (x.compareTo(this.m) >= 0) x.subTo(this.m, x);
    }
    function montSqrTo(x, r) {
      x.squareTo(r);
      this.reduce(r);
    }
    function montMulTo(x, y, r) {
      x.multiplyTo(y, r);
      this.reduce(r);
    }
    Montgomery.prototype.convert = montConvert;
    Montgomery.prototype.revert = montRevert;
    Montgomery.prototype.reduce = montReduce;
    Montgomery.prototype.mulTo = montMulTo;
    Montgomery.prototype.sqrTo = montSqrTo;
    function bnpIsEven() {
      return (this.t > 0 ? this[0] & 1 : this.s) === 0;
    }
    function bnpExp(e, z) {
      if (e > 4294967295 || e < 1) return BigInteger.ONE;
      var r = nbi(), r2 = nbi(), g = z.convert(this), i = nbits(e) - 1;
      g.copyTo(r);
      while (--i >= 0) {
        z.sqrTo(r, r2);
        if ((e & 1 << i) > 0) z.mulTo(r2, g, r);
        else {
          var t = r;
          r = r2;
          r2 = t;
        }
      }
      return z.revert(r);
    }
    function bnModPowInt(e, m) {
      var z;
      if (e < 256 || m.isEven()) z = new Classic(m);
      else z = new Montgomery(m);
      return this.exp(e, z);
    }
    function bnClone() {
      var r = nbi();
      this.copyTo(r);
      return r;
    }
    function bnIntValue() {
      if (this.s < 0) {
        if (this.t == 1) return this[0] - this.DV;
        else if (this.t === 0) return -1;
      } else if (this.t == 1) return this[0];
      else if (this.t === 0) return 0;
      return (this[1] & (1 << 32 - this.DB) - 1) << this.DB | this[0];
    }
    function bnByteValue() {
      return this.t == 0 ? this.s : this[0] << 24 >> 24;
    }
    function bnShortValue() {
      return this.t == 0 ? this.s : this[0] << 16 >> 16;
    }
    function bnpChunkSize(r) {
      return Math.floor(Math.LN2 * this.DB / Math.log(r));
    }
    function bnSigNum() {
      if (this.s < 0) return -1;
      else if (this.t <= 0 || this.t == 1 && this[0] <= 0) return 0;
      else return 1;
    }
    function bnpToRadix(b) {
      if (b == null) b = 10;
      if (this.signum() === 0 || b < 2 || b > 36) return "0";
      var cs = this.chunkSize(b);
      var a = Math.pow(b, cs);
      var d = nbv(a), y = nbi(), z = nbi(), r = "";
      this.divRemTo(d, y, z);
      while (y.signum() > 0) {
        r = (a + z.intValue()).toString(b).substr(1) + r;
        y.divRemTo(d, y, z);
      }
      return z.intValue().toString(b) + r;
    }
    function bnpFromRadix(s, b) {
      this.fromInt(0);
      if (b == null) b = 10;
      var cs = this.chunkSize(b);
      var d = Math.pow(b, cs), mi = false, j = 0, w = 0;
      for (var i = 0; i < s.length; ++i) {
        var x = intAt(s, i);
        if (x < 0) {
          if (s.charAt(i) == "-" && this.signum() === 0) mi = true;
          continue;
        }
        w = b * w + x;
        if (++j >= cs) {
          this.dMultiply(d);
          this.dAddOffset(w, 0);
          j = 0;
          w = 0;
        }
      }
      if (j > 0) {
        this.dMultiply(Math.pow(b, j));
        this.dAddOffset(w, 0);
      }
      if (mi) BigInteger.ZERO.subTo(this, this);
    }
    function bnpFromNumber(a, b) {
      if ("number" == typeof b) {
        if (a < 2) this.fromInt(1);
        else {
          this.fromNumber(a);
          if (!this.testBit(a - 1))
            this.bitwiseTo(BigInteger.ONE.shiftLeft(a - 1), op_or, this);
          if (this.isEven()) this.dAddOffset(1, 0);
          while (!this.isProbablePrime(b)) {
            this.dAddOffset(2, 0);
            if (this.bitLength() > a) this.subTo(BigInteger.ONE.shiftLeft(a - 1), this);
          }
        }
      } else {
        var x = crypt.randomBytes((a >> 3) + 1);
        var t = a & 7;
        if (t > 0)
          x[0] &= (1 << t) - 1;
        else
          x[0] = 0;
        this.fromByteArray(x);
      }
    }
    function bnToByteArray() {
      var i = this.t, r = new Array();
      r[0] = this.s;
      var p = this.DB - i * this.DB % 8, d, k = 0;
      if (i-- > 0) {
        if (p < this.DB && (d = this[i] >> p) != (this.s & this.DM) >> p)
          r[k++] = d | this.s << this.DB - p;
        while (i >= 0) {
          if (p < 8) {
            d = (this[i] & (1 << p) - 1) << 8 - p;
            d |= this[--i] >> (p += this.DB - 8);
          } else {
            d = this[i] >> (p -= 8) & 255;
            if (p <= 0) {
              p += this.DB;
              --i;
            }
          }
          if ((d & 128) != 0) d |= -256;
          if (k === 0 && (this.s & 128) != (d & 128)) ++k;
          if (k > 0 || d != this.s) r[k++] = d;
        }
      }
      return r;
    }
    function bnToBuffer(trimOrSize) {
      var res = Buffer.from(this.toByteArray());
      if (trimOrSize === true && res[0] === 0) {
        res = res.slice(1);
      } else if (typeof trimOrSize == "number") {
        if (res.length > trimOrSize) {
          for (var i = 0; i < res.length - trimOrSize; i++) {
            if (res[i] !== 0) {
              return null;
            }
          }
          return res.slice(res.length - trimOrSize);
        } else if (res.length < trimOrSize) {
          var padded = Buffer.alloc(trimOrSize);
          padded.fill(0, 0, trimOrSize - res.length);
          res.copy(padded, trimOrSize - res.length);
          return padded;
        }
      }
      return res;
    }
    function bnEquals(a) {
      return this.compareTo(a) == 0;
    }
    function bnMin(a) {
      return this.compareTo(a) < 0 ? this : a;
    }
    function bnMax(a) {
      return this.compareTo(a) > 0 ? this : a;
    }
    function bnpBitwiseTo(a, op, r) {
      var i, f, m = Math.min(a.t, this.t);
      for (i = 0; i < m; ++i) r[i] = op(this[i], a[i]);
      if (a.t < this.t) {
        f = a.s & this.DM;
        for (i = m; i < this.t; ++i) r[i] = op(this[i], f);
        r.t = this.t;
      } else {
        f = this.s & this.DM;
        for (i = m; i < a.t; ++i) r[i] = op(f, a[i]);
        r.t = a.t;
      }
      r.s = op(this.s, a.s);
      r.clamp();
    }
    function op_and(x, y) {
      return x & y;
    }
    function bnAnd(a) {
      var r = nbi();
      this.bitwiseTo(a, op_and, r);
      return r;
    }
    function op_or(x, y) {
      return x | y;
    }
    function bnOr(a) {
      var r = nbi();
      this.bitwiseTo(a, op_or, r);
      return r;
    }
    function op_xor(x, y) {
      return x ^ y;
    }
    function bnXor(a) {
      var r = nbi();
      this.bitwiseTo(a, op_xor, r);
      return r;
    }
    function op_andnot(x, y) {
      return x & ~y;
    }
    function bnAndNot(a) {
      var r = nbi();
      this.bitwiseTo(a, op_andnot, r);
      return r;
    }
    function bnNot() {
      var r = nbi();
      for (var i = 0; i < this.t; ++i) r[i] = this.DM & ~this[i];
      r.t = this.t;
      r.s = ~this.s;
      return r;
    }
    function bnShiftLeft(n) {
      var r = nbi();
      if (n < 0) this.rShiftTo(-n, r);
      else this.lShiftTo(n, r);
      return r;
    }
    function bnShiftRight(n) {
      var r = nbi();
      if (n < 0) this.lShiftTo(-n, r);
      else this.rShiftTo(n, r);
      return r;
    }
    function lbit(x) {
      if (x === 0) return -1;
      var r = 0;
      if ((x & 65535) === 0) {
        x >>= 16;
        r += 16;
      }
      if ((x & 255) === 0) {
        x >>= 8;
        r += 8;
      }
      if ((x & 15) === 0) {
        x >>= 4;
        r += 4;
      }
      if ((x & 3) === 0) {
        x >>= 2;
        r += 2;
      }
      if ((x & 1) === 0) ++r;
      return r;
    }
    function bnGetLowestSetBit() {
      for (var i = 0; i < this.t; ++i)
        if (this[i] != 0) return i * this.DB + lbit(this[i]);
      if (this.s < 0) return this.t * this.DB;
      return -1;
    }
    function cbit(x) {
      var r = 0;
      while (x != 0) {
        x &= x - 1;
        ++r;
      }
      return r;
    }
    function bnBitCount() {
      var r = 0, x = this.s & this.DM;
      for (var i = 0; i < this.t; ++i) r += cbit(this[i] ^ x);
      return r;
    }
    function bnTestBit(n) {
      var j = Math.floor(n / this.DB);
      if (j >= this.t) return this.s != 0;
      return (this[j] & 1 << n % this.DB) != 0;
    }
    function bnpChangeBit(n, op) {
      var r = BigInteger.ONE.shiftLeft(n);
      this.bitwiseTo(r, op, r);
      return r;
    }
    function bnSetBit(n) {
      return this.changeBit(n, op_or);
    }
    function bnClearBit(n) {
      return this.changeBit(n, op_andnot);
    }
    function bnFlipBit(n) {
      return this.changeBit(n, op_xor);
    }
    function bnpAddTo(a, r) {
      var i = 0, c = 0, m = Math.min(a.t, this.t);
      while (i < m) {
        c += this[i] + a[i];
        r[i++] = c & this.DM;
        c >>= this.DB;
      }
      if (a.t < this.t) {
        c += a.s;
        while (i < this.t) {
          c += this[i];
          r[i++] = c & this.DM;
          c >>= this.DB;
        }
        c += this.s;
      } else {
        c += this.s;
        while (i < a.t) {
          c += a[i];
          r[i++] = c & this.DM;
          c >>= this.DB;
        }
        c += a.s;
      }
      r.s = c < 0 ? -1 : 0;
      if (c > 0) r[i++] = c;
      else if (c < -1) r[i++] = this.DV + c;
      r.t = i;
      r.clamp();
    }
    function bnAdd(a) {
      var r = nbi();
      this.addTo(a, r);
      return r;
    }
    function bnSubtract(a) {
      var r = nbi();
      this.subTo(a, r);
      return r;
    }
    function bnMultiply(a) {
      var r = nbi();
      this.multiplyTo(a, r);
      return r;
    }
    function bnSquare() {
      var r = nbi();
      this.squareTo(r);
      return r;
    }
    function bnDivide(a) {
      var r = nbi();
      this.divRemTo(a, r, null);
      return r;
    }
    function bnRemainder(a) {
      var r = nbi();
      this.divRemTo(a, null, r);
      return r;
    }
    function bnDivideAndRemainder(a) {
      var q = nbi(), r = nbi();
      this.divRemTo(a, q, r);
      return new Array(q, r);
    }
    function bnpDMultiply(n) {
      this[this.t] = this.am(0, n - 1, this, 0, 0, this.t);
      ++this.t;
      this.clamp();
    }
    function bnpDAddOffset(n, w) {
      if (n === 0) return;
      while (this.t <= w) this[this.t++] = 0;
      this[w] += n;
      while (this[w] >= this.DV) {
        this[w] -= this.DV;
        if (++w >= this.t) this[this.t++] = 0;
        ++this[w];
      }
    }
    function NullExp() {
    }
    function nNop(x) {
      return x;
    }
    function nMulTo(x, y, r) {
      x.multiplyTo(y, r);
    }
    function nSqrTo(x, r) {
      x.squareTo(r);
    }
    NullExp.prototype.convert = nNop;
    NullExp.prototype.revert = nNop;
    NullExp.prototype.mulTo = nMulTo;
    NullExp.prototype.sqrTo = nSqrTo;
    function bnPow(e) {
      return this.exp(e, new NullExp());
    }
    function bnpMultiplyLowerTo(a, n, r) {
      var i = Math.min(this.t + a.t, n);
      r.s = 0;
      r.t = i;
      while (i > 0) r[--i] = 0;
      var j;
      for (j = r.t - this.t; i < j; ++i) r[i + this.t] = this.am(0, a[i], r, i, 0, this.t);
      for (j = Math.min(a.t, n); i < j; ++i) this.am(0, a[i], r, i, 0, n - i);
      r.clamp();
    }
    function bnpMultiplyUpperTo(a, n, r) {
      --n;
      var i = r.t = this.t + a.t - n;
      r.s = 0;
      while (--i >= 0) r[i] = 0;
      for (i = Math.max(n - this.t, 0); i < a.t; ++i)
        r[this.t + i - n] = this.am(n - i, a[i], r, 0, 0, this.t + i - n);
      r.clamp();
      r.drShiftTo(1, r);
    }
    function Barrett(m) {
      this.r2 = nbi();
      this.q3 = nbi();
      BigInteger.ONE.dlShiftTo(2 * m.t, this.r2);
      this.mu = this.r2.divide(m);
      this.m = m;
    }
    function barrettConvert(x) {
      if (x.s < 0 || x.t > 2 * this.m.t) return x.mod(this.m);
      else if (x.compareTo(this.m) < 0) return x;
      else {
        var r = nbi();
        x.copyTo(r);
        this.reduce(r);
        return r;
      }
    }
    function barrettRevert(x) {
      return x;
    }
    function barrettReduce(x) {
      x.drShiftTo(this.m.t - 1, this.r2);
      if (x.t > this.m.t + 1) {
        x.t = this.m.t + 1;
        x.clamp();
      }
      this.mu.multiplyUpperTo(this.r2, this.m.t + 1, this.q3);
      this.m.multiplyLowerTo(this.q3, this.m.t + 1, this.r2);
      while (x.compareTo(this.r2) < 0) x.dAddOffset(1, this.m.t + 1);
      x.subTo(this.r2, x);
      while (x.compareTo(this.m) >= 0) x.subTo(this.m, x);
    }
    function barrettSqrTo(x, r) {
      x.squareTo(r);
      this.reduce(r);
    }
    function barrettMulTo(x, y, r) {
      x.multiplyTo(y, r);
      this.reduce(r);
    }
    Barrett.prototype.convert = barrettConvert;
    Barrett.prototype.revert = barrettRevert;
    Barrett.prototype.reduce = barrettReduce;
    Barrett.prototype.mulTo = barrettMulTo;
    Barrett.prototype.sqrTo = barrettSqrTo;
    function bnModPow(e, m) {
      var i = e.bitLength(), k, r = nbv(1), z;
      if (i <= 0) return r;
      else if (i < 18) k = 1;
      else if (i < 48) k = 3;
      else if (i < 144) k = 4;
      else if (i < 768) k = 5;
      else k = 6;
      if (i < 8)
        z = new Classic(m);
      else if (m.isEven())
        z = new Barrett(m);
      else
        z = new Montgomery(m);
      var g = new Array(), n = 3, k1 = k - 1, km = (1 << k) - 1;
      g[1] = z.convert(this);
      if (k > 1) {
        var g2 = nbi();
        z.sqrTo(g[1], g2);
        while (n <= km) {
          g[n] = nbi();
          z.mulTo(g2, g[n - 2], g[n]);
          n += 2;
        }
      }
      var j = e.t - 1, w, is1 = true, r2 = nbi(), t;
      i = nbits(e[j]) - 1;
      while (j >= 0) {
        if (i >= k1) w = e[j] >> i - k1 & km;
        else {
          w = (e[j] & (1 << i + 1) - 1) << k1 - i;
          if (j > 0) w |= e[j - 1] >> this.DB + i - k1;
        }
        n = k;
        while ((w & 1) === 0) {
          w >>= 1;
          --n;
        }
        if ((i -= n) < 0) {
          i += this.DB;
          --j;
        }
        if (is1) {
          g[w].copyTo(r);
          is1 = false;
        } else {
          while (n > 1) {
            z.sqrTo(r, r2);
            z.sqrTo(r2, r);
            n -= 2;
          }
          if (n > 0) z.sqrTo(r, r2);
          else {
            t = r;
            r = r2;
            r2 = t;
          }
          z.mulTo(r2, g[w], r);
        }
        while (j >= 0 && (e[j] & 1 << i) === 0) {
          z.sqrTo(r, r2);
          t = r;
          r = r2;
          r2 = t;
          if (--i < 0) {
            i = this.DB - 1;
            --j;
          }
        }
      }
      return z.revert(r);
    }
    function bnGCD(a) {
      var x = this.s < 0 ? this.negate() : this.clone();
      var y = a.s < 0 ? a.negate() : a.clone();
      if (x.compareTo(y) < 0) {
        var t = x;
        x = y;
        y = t;
      }
      var i = x.getLowestSetBit(), g = y.getLowestSetBit();
      if (g < 0) return x;
      if (i < g) g = i;
      if (g > 0) {
        x.rShiftTo(g, x);
        y.rShiftTo(g, y);
      }
      while (x.signum() > 0) {
        if ((i = x.getLowestSetBit()) > 0) x.rShiftTo(i, x);
        if ((i = y.getLowestSetBit()) > 0) y.rShiftTo(i, y);
        if (x.compareTo(y) >= 0) {
          x.subTo(y, x);
          x.rShiftTo(1, x);
        } else {
          y.subTo(x, y);
          y.rShiftTo(1, y);
        }
      }
      if (g > 0) y.lShiftTo(g, y);
      return y;
    }
    function bnpModInt(n) {
      if (n <= 0) return 0;
      var d = this.DV % n, r = this.s < 0 ? n - 1 : 0;
      if (this.t > 0)
        if (d === 0) r = this[0] % n;
        else for (var i = this.t - 1; i >= 0; --i) r = (d * r + this[i]) % n;
      return r;
    }
    function bnModInverse(m) {
      var ac = m.isEven();
      if (this.isEven() && ac || m.signum() === 0) return BigInteger.ZERO;
      var u = m.clone(), v = this.clone();
      var a = nbv(1), b = nbv(0), c = nbv(0), d = nbv(1);
      while (u.signum() != 0) {
        while (u.isEven()) {
          u.rShiftTo(1, u);
          if (ac) {
            if (!a.isEven() || !b.isEven()) {
              a.addTo(this, a);
              b.subTo(m, b);
            }
            a.rShiftTo(1, a);
          } else if (!b.isEven()) b.subTo(m, b);
          b.rShiftTo(1, b);
        }
        while (v.isEven()) {
          v.rShiftTo(1, v);
          if (ac) {
            if (!c.isEven() || !d.isEven()) {
              c.addTo(this, c);
              d.subTo(m, d);
            }
            c.rShiftTo(1, c);
          } else if (!d.isEven()) d.subTo(m, d);
          d.rShiftTo(1, d);
        }
        if (u.compareTo(v) >= 0) {
          u.subTo(v, u);
          if (ac) a.subTo(c, a);
          b.subTo(d, b);
        } else {
          v.subTo(u, v);
          if (ac) c.subTo(a, c);
          d.subTo(b, d);
        }
      }
      if (v.compareTo(BigInteger.ONE) != 0) return BigInteger.ZERO;
      if (d.compareTo(m) >= 0) return d.subtract(m);
      if (d.signum() < 0) d.addTo(m, d);
      else return d;
      if (d.signum() < 0) return d.add(m);
      else return d;
    }
    var lowprimes = [2, 3, 5, 7, 11, 13, 17, 19, 23, 29, 31, 37, 41, 43, 47, 53, 59, 61, 67, 71, 73, 79, 83, 89, 97, 101, 103, 107, 109, 113, 127, 131, 137, 139, 149, 151, 157, 163, 167, 173, 179, 181, 191, 193, 197, 199, 211, 223, 227, 229, 233, 239, 241, 251, 257, 263, 269, 271, 277, 281, 283, 293, 307, 311, 313, 317, 331, 337, 347, 349, 353, 359, 367, 373, 379, 383, 389, 397, 401, 409, 419, 421, 431, 433, 439, 443, 449, 457, 461, 463, 467, 479, 487, 491, 499, 503, 509, 521, 523, 541, 547, 557, 563, 569, 571, 577, 587, 593, 599, 601, 607, 613, 617, 619, 631, 641, 643, 647, 653, 659, 661, 673, 677, 683, 691, 701, 709, 719, 727, 733, 739, 743, 751, 757, 761, 769, 773, 787, 797, 809, 811, 821, 823, 827, 829, 839, 853, 857, 859, 863, 877, 881, 883, 887, 907, 911, 919, 929, 937, 941, 947, 953, 967, 971, 977, 983, 991, 997];
    var lplim = (1 << 26) / lowprimes[lowprimes.length - 1];
    function bnIsProbablePrime(t) {
      var i, x = this.abs();
      if (x.t == 1 && x[0] <= lowprimes[lowprimes.length - 1]) {
        for (i = 0; i < lowprimes.length; ++i)
          if (x[0] == lowprimes[i]) return true;
        return false;
      }
      if (x.isEven()) return false;
      i = 1;
      while (i < lowprimes.length) {
        var m = lowprimes[i], j = i + 1;
        while (j < lowprimes.length && m < lplim) m *= lowprimes[j++];
        m = x.modInt(m);
        while (i < j) if (m % lowprimes[i++] === 0) return false;
      }
      return x.millerRabin(t);
    }
    function bnpMillerRabin(t) {
      var n1 = this.subtract(BigInteger.ONE);
      var k = n1.getLowestSetBit();
      if (k <= 0) return false;
      var r = n1.shiftRight(k);
      t = t + 1 >> 1;
      if (t > lowprimes.length) t = lowprimes.length;
      var a = nbi();
      for (var i = 0; i < t; ++i) {
        a.fromInt(lowprimes[Math.floor(Math.random() * lowprimes.length)]);
        var y = a.modPow(r, this);
        if (y.compareTo(BigInteger.ONE) != 0 && y.compareTo(n1) != 0) {
          var j = 1;
          while (j++ < k && y.compareTo(n1) != 0) {
            y = y.modPowInt(2, this);
            if (y.compareTo(BigInteger.ONE) === 0) return false;
          }
          if (y.compareTo(n1) != 0) return false;
        }
      }
      return true;
    }
    BigInteger.prototype.copyTo = bnpCopyTo;
    BigInteger.prototype.fromInt = bnpFromInt;
    BigInteger.prototype.fromString = bnpFromString;
    BigInteger.prototype.fromByteArray = bnpFromByteArray;
    BigInteger.prototype.fromBuffer = bnpFromBuffer;
    BigInteger.prototype.clamp = bnpClamp;
    BigInteger.prototype.dlShiftTo = bnpDLShiftTo;
    BigInteger.prototype.drShiftTo = bnpDRShiftTo;
    BigInteger.prototype.lShiftTo = bnpLShiftTo;
    BigInteger.prototype.rShiftTo = bnpRShiftTo;
    BigInteger.prototype.subTo = bnpSubTo;
    BigInteger.prototype.multiplyTo = bnpMultiplyTo;
    BigInteger.prototype.squareTo = bnpSquareTo;
    BigInteger.prototype.divRemTo = bnpDivRemTo;
    BigInteger.prototype.invDigit = bnpInvDigit;
    BigInteger.prototype.isEven = bnpIsEven;
    BigInteger.prototype.exp = bnpExp;
    BigInteger.prototype.chunkSize = bnpChunkSize;
    BigInteger.prototype.toRadix = bnpToRadix;
    BigInteger.prototype.fromRadix = bnpFromRadix;
    BigInteger.prototype.fromNumber = bnpFromNumber;
    BigInteger.prototype.bitwiseTo = bnpBitwiseTo;
    BigInteger.prototype.changeBit = bnpChangeBit;
    BigInteger.prototype.addTo = bnpAddTo;
    BigInteger.prototype.dMultiply = bnpDMultiply;
    BigInteger.prototype.dAddOffset = bnpDAddOffset;
    BigInteger.prototype.multiplyLowerTo = bnpMultiplyLowerTo;
    BigInteger.prototype.multiplyUpperTo = bnpMultiplyUpperTo;
    BigInteger.prototype.modInt = bnpModInt;
    BigInteger.prototype.millerRabin = bnpMillerRabin;
    BigInteger.prototype.toString = bnToString;
    BigInteger.prototype.negate = bnNegate;
    BigInteger.prototype.abs = bnAbs;
    BigInteger.prototype.compareTo = bnCompareTo;
    BigInteger.prototype.bitLength = bnBitLength;
    BigInteger.prototype.mod = bnMod;
    BigInteger.prototype.modPowInt = bnModPowInt;
    BigInteger.prototype.clone = bnClone;
    BigInteger.prototype.intValue = bnIntValue;
    BigInteger.prototype.byteValue = bnByteValue;
    BigInteger.prototype.shortValue = bnShortValue;
    BigInteger.prototype.signum = bnSigNum;
    BigInteger.prototype.toByteArray = bnToByteArray;
    BigInteger.prototype.toBuffer = bnToBuffer;
    BigInteger.prototype.equals = bnEquals;
    BigInteger.prototype.eq = bnEqual;
    BigInteger.prototype.gt = bnGreater;
    BigInteger.prototype.gte = bnGreaterOrEqual;
    BigInteger.prototype.lt = bnLesser;
    BigInteger.prototype.lte = bnLesserOrEqual;
    BigInteger.prototype.min = bnMin;
    BigInteger.prototype.max = bnMax;
    BigInteger.prototype.and = bnAnd;
    BigInteger.prototype.or = bnOr;
    BigInteger.prototype.xor = bnXor;
    BigInteger.prototype.andNot = bnAndNot;
    BigInteger.prototype.not = bnNot;
    BigInteger.prototype.shiftLeft = bnShiftLeft;
    BigInteger.prototype.shiftRight = bnShiftRight;
    BigInteger.prototype.getLowestSetBit = bnGetLowestSetBit;
    BigInteger.prototype.bitCount = bnBitCount;
    BigInteger.prototype.testBit = bnTestBit;
    BigInteger.prototype.setBit = bnSetBit;
    BigInteger.prototype.clearBit = bnClearBit;
    BigInteger.prototype.flipBit = bnFlipBit;
    BigInteger.prototype.add = bnAdd;
    BigInteger.prototype.subtract = bnSubtract;
    BigInteger.prototype.multiply = bnMultiply;
    BigInteger.prototype.divide = bnDivide;
    BigInteger.prototype.remainder = bnRemainder;
    BigInteger.prototype.divideAndRemainder = bnDivideAndRemainder;
    BigInteger.prototype.modPow = bnModPow;
    BigInteger.prototype.modInverse = bnModInverse;
    BigInteger.prototype.pow = bnPow;
    BigInteger.prototype.gcd = bnGCD;
    BigInteger.prototype.isProbablePrime = bnIsProbablePrime;
    BigInteger.int2char = int2char;
    BigInteger.ZERO = nbv(0);
    BigInteger.ONE = nbv(1);
    BigInteger.prototype.square = bnSquare;
    module2.exports = BigInteger;
  }
});

// node_modules/fast-srp-hap/lib/params.js
var require_params = __commonJS({
  "node_modules/fast-srp-hap/lib/params.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: true });
    exports2.params = void 0;
    exports2.hex = hex;
    var BigInteger = require_jsbn();
    function hex(s) {
      return new BigInteger(s.split(/\s|\n/).join(""), 16);
    }
    exports2.params = {
      1024: {
        N_length_bits: 1024,
        N: hex(`
      EEAF0AB9 ADB38DD6 9C33F80A FA8FC5E8 60726187 75FF3C0B 9EA2314C
      9C256576 D674DF74 96EA81D3 383B4813 D692C6E0 E0D5D8E2 50B98BE4
      8E495C1D 6089DAD1 5DC7D7B4 6154D6B6 CE8EF4AD 69B15D49 82559B29
      7BCF1885 C529F566 660E57EC 68EDBC3C 05726CC0 2FD4CBF4 976EAA9A
      FD5138FE 8376435B 9FC61D2F C0EB06E3
    `),
        g: hex("02"),
        hash: "sha1"
      },
      1536: {
        N_length_bits: 1536,
        N: hex(`
      9DEF3CAF B939277A B1F12A86 17A47BBB DBA51DF4 99AC4C80 BEEEA961
      4B19CC4D 5F4F5F55 6E27CBDE 51C6A94B E4607A29 1558903B A0D0F843
      80B655BB 9A22E8DC DF028A7C EC67F0D0 8134B1C8 B9798914 9B609E0B
      E3BAB63D 47548381 DBC5B1FC 764E3F4B 53DD9DA1 158BFD3E 2B9C8CF5
      6EDF0195 39349627 DB2FD53D 24B7C486 65772E43 7D6C7F8C E442734A
      F7CCB7AE 837C264A E3A9BEB8 7F8A2FE9 B8B5292E 5A021FFF 5E91479E
      8CE7A28C 2442C6F3 15180F93 499A234D CF76E3FE D135F9BB
    `),
        g: hex("02"),
        hash: "sha1"
      },
      2048: {
        N_length_bits: 2048,
        N: hex(`
      AC6BDB41 324A9A9B F166DE5E 1389582F AF72B665 1987EE07 FC319294
      3DB56050 A37329CB B4A099ED 8193E075 7767A13D D52312AB 4B03310D
      CD7F48A9 DA04FD50 E8083969 EDB767B0 CF609517 9A163AB3 661A05FB
      D5FAAAE8 2918A996 2F0B93B8 55F97993 EC975EEA A80D740A DBF4FF74
      7359D041 D5C33EA7 1D281E44 6B14773B CA97B43A 23FB8016 76BD207A
      436C6481 F1D2B907 8717461A 5B9D32E6 88F87748 544523B5 24B0D57D
      5EA77A27 75D2ECFA 032CFBDB F52FB378 61602790 04E57AE6 AF874E73
      03CE5329 9CCC041C 7BC308D8 2A5698F3 A8D0C382 71AE35F8 E9DBFBB6
      94B5C803 D89F7AE4 35DE236D 525F5475 9B65E372 FCD68EF2 0FA7111F
      9E4AFF73
    `),
        g: hex("02"),
        hash: "sha256"
      },
      3072: {
        N_length_bits: 3072,
        N: hex(`
      FFFFFFFF FFFFFFFF C90FDAA2 2168C234 C4C6628B 80DC1CD1 29024E08
      8A67CC74 020BBEA6 3B139B22 514A0879 8E3404DD EF9519B3 CD3A431B
      302B0A6D F25F1437 4FE1356D 6D51C245 E485B576 625E7EC6 F44C42E9
      A637ED6B 0BFF5CB6 F406B7ED EE386BFB 5A899FA5 AE9F2411 7C4B1FE6
      49286651 ECE45B3D C2007CB8 A163BF05 98DA4836 1C55D39A 69163FA8
      FD24CF5F 83655D23 DCA3AD96 1C62F356 208552BB 9ED52907 7096966D
      670C354E 4ABC9804 F1746C08 CA18217C 32905E46 2E36CE3B E39E772C
      180E8603 9B2783A2 EC07A28F B5C55DF0 6F4C52C9 DE2BCBF6 95581718
      3995497C EA956AE5 15D22618 98FA0510 15728E5A 8AAAC42D AD33170D
      04507A33 A85521AB DF1CBA64 ECFB8504 58DBEF0A 8AEA7157 5D060C7D
      B3970F85 A6E1E4C7 ABF5AE8C DB0933D7 1E8C94E0 4A25619D CEE3D226
      1AD2EE6B F12FFA06 D98A0864 D8760273 3EC86A64 521F2B18 177B200C
      BBE11757 7A615D6C 770988C0 BAD946E2 08E24FA0 74E5AB31 43DB5BFC
      E0FD108E 4B82D120 A93AD2CA FFFFFFFF FFFFFFFF
    `),
        g: hex("05"),
        hash: "sha256"
      },
      hap: {
        N_length_bits: 3072,
        N: hex(`
      FFFFFFFF FFFFFFFF C90FDAA2 2168C234 C4C6628B 80DC1CD1 29024E08
      8A67CC74 020BBEA6 3B139B22 514A0879 8E3404DD EF9519B3 CD3A431B
      302B0A6D F25F1437 4FE1356D 6D51C245 E485B576 625E7EC6 F44C42E9
      A637ED6B 0BFF5CB6 F406B7ED EE386BFB 5A899FA5 AE9F2411 7C4B1FE6
      49286651 ECE45B3D C2007CB8 A163BF05 98DA4836 1C55D39A 69163FA8
      FD24CF5F 83655D23 DCA3AD96 1C62F356 208552BB 9ED52907 7096966D
      670C354E 4ABC9804 F1746C08 CA18217C 32905E46 2E36CE3B E39E772C
      180E8603 9B2783A2 EC07A28F B5C55DF0 6F4C52C9 DE2BCBF6 95581718
      3995497C EA956AE5 15D22618 98FA0510 15728E5A 8AAAC42D AD33170D
      04507A33 A85521AB DF1CBA64 ECFB8504 58DBEF0A 8AEA7157 5D060C7D
      B3970F85 A6E1E4C7 ABF5AE8C DB0933D7 1E8C94E0 4A25619D CEE3D226
      1AD2EE6B F12FFA06 D98A0864 D8760273 3EC86A64 521F2B18 177B200C
      BBE11757 7A615D6C 770988C0 BAD946E2 08E24FA0 74E5AB31 43DB5BFC
      E0FD108E 4B82D120 A93AD2CA FFFFFFFF FFFFFFFF
    `),
        g: hex("05"),
        hash: "sha512"
      },
      4096: {
        N_length_bits: 4096,
        N: hex(`
      FFFFFFFF FFFFFFFF C90FDAA2 2168C234 C4C6628B 80DC1CD1 29024E08
      8A67CC74 020BBEA6 3B139B22 514A0879 8E3404DD EF9519B3 CD3A431B
      302B0A6D F25F1437 4FE1356D 6D51C245 E485B576 625E7EC6 F44C42E9
      A637ED6B 0BFF5CB6 F406B7ED EE386BFB 5A899FA5 AE9F2411 7C4B1FE6
      49286651 ECE45B3D C2007CB8 A163BF05 98DA4836 1C55D39A 69163FA8
      FD24CF5F 83655D23 DCA3AD96 1C62F356 208552BB 9ED52907 7096966D
      670C354E 4ABC9804 F1746C08 CA18217C 32905E46 2E36CE3B E39E772C
      180E8603 9B2783A2 EC07A28F B5C55DF0 6F4C52C9 DE2BCBF6 95581718
      3995497C EA956AE5 15D22618 98FA0510 15728E5A 8AAAC42D AD33170D
      04507A33 A85521AB DF1CBA64 ECFB8504 58DBEF0A 8AEA7157 5D060C7D
      B3970F85 A6E1E4C7 ABF5AE8C DB0933D7 1E8C94E0 4A25619D CEE3D226
      1AD2EE6B F12FFA06 D98A0864 D8760273 3EC86A64 521F2B18 177B200C
      BBE11757 7A615D6C 770988C0 BAD946E2 08E24FA0 74E5AB31 43DB5BFC
      E0FD108E 4B82D120 A9210801 1A723C12 A787E6D7 88719A10 BDBA5B26
      99C32718 6AF4E23C 1A946834 B6150BDA 2583E9CA 2AD44CE8 DBBBC2DB
      04DE8EF9 2E8EFC14 1FBECAA6 287C5947 4E6BC05D 99B2964F A090C3A2
      233BA186 515BE7ED 1F612970 CEE2D7AF B81BDD76 2170481C D0069127
      D5B05AA9 93B4EA98 8D8FDDC1 86FFB7DC 90A6C08F 4DF435C9 34063199
      FFFFFFFF FFFFFFFF
    `),
        g: hex("05"),
        hash: "sha256"
      },
      6244: {
        N_length_bits: 6244,
        N: hex(`
      FFFFFFFF FFFFFFFF C90FDAA2 2168C234 C4C6628B 80DC1CD1 29024E08
      8A67CC74 020BBEA6 3B139B22 514A0879 8E3404DD EF9519B3 CD3A431B
      302B0A6D F25F1437 4FE1356D 6D51C245 E485B576 625E7EC6 F44C42E9
      A637ED6B 0BFF5CB6 F406B7ED EE386BFB 5A899FA5 AE9F2411 7C4B1FE6
      49286651 ECE45B3D C2007CB8 A163BF05 98DA4836 1C55D39A 69163FA8
      FD24CF5F 83655D23 DCA3AD96 1C62F356 208552BB 9ED52907 7096966D
      670C354E 4ABC9804 F1746C08 CA18217C 32905E46 2E36CE3B E39E772C
      180E8603 9B2783A2 EC07A28F B5C55DF0 6F4C52C9 DE2BCBF6 95581718
      3995497C EA956AE5 15D22618 98FA0510 15728E5A 8AAAC42D AD33170D
      04507A33 A85521AB DF1CBA64 ECFB8504 58DBEF0A 8AEA7157 5D060C7D
      B3970F85 A6E1E4C7 ABF5AE8C DB0933D7 1E8C94E0 4A25619D CEE3D226
      1AD2EE6B F12FFA06 D98A0864 D8760273 3EC86A64 521F2B18 177B200C
      BBE11757 7A615D6C 770988C0 BAD946E2 08E24FA0 74E5AB31 43DB5BFC
      E0FD108E 4B82D120 A9210801 1A723C12 A787E6D7 88719A10 BDBA5B26
      99C32718 6AF4E23C 1A946834 B6150BDA 2583E9CA 2AD44CE8 DBBBC2DB
      04DE8EF9 2E8EFC14 1FBECAA6 287C5947 4E6BC05D 99B2964F A090C3A2
      233BA186 515BE7ED 1F612970 CEE2D7AF B81BDD76 2170481C D0069127
      D5B05AA9 93B4EA98 8D8FDDC1 86FFB7DC 90A6C08F 4DF435C9 34028492
      36C3FAB4 D27C7026 C1D4DCB2 602646DE C9751E76 3DBA37BD F8FF9406
      AD9E530E E5DB382F 413001AE B06A53ED 9027D831 179727B0 865A8918
      DA3EDBEB CF9B14ED 44CE6CBA CED4BB1B DB7F1447 E6CC254B 33205151
      2BD7AF42 6FB8F401 378CD2BF 5983CA01 C64B92EC F032EA15 D1721D03
      F482D7CE 6E74FEF6 D55E702F 46980C82 B5A84031 900B1C9E 59E7C97F
      BEC7E8F3 23A97A7E 36CC88BE 0F1D45B7 FF585AC5 4BD407B2 2B4154AA
      CC8F6D7E BF48E1D8 14CC5ED2 0F8037E0 A79715EE F29BE328 06A1D58B
      B7C5DA76 F550AA3D 8A1FBFF0 EB19CCB1 A313D55C DA56C9EC 2EF29632
      387FE8D7 6E3C0468 043E8F66 3F4860EE 12BF2D5B 0B7474D6 E694F91E
      6DCC4024 FFFFFFFF FFFFFFFF
    `),
        g: hex("05"),
        hash: "sha256"
      },
      8192: {
        N_length_bits: 8192,
        N: hex(`
      FFFFFFFF FFFFFFFF C90FDAA2 2168C234 C4C6628B 80DC1CD1 29024E08
      8A67CC74 020BBEA6 3B139B22 514A0879 8E3404DD EF9519B3 CD3A431B
      302B0A6D F25F1437 4FE1356D 6D51C245 E485B576 625E7EC6 F44C42E9
      A637ED6B 0BFF5CB6 F406B7ED EE386BFB 5A899FA5 AE9F2411 7C4B1FE6
      49286651 ECE45B3D C2007CB8 A163BF05 98DA4836 1C55D39A 69163FA8
      FD24CF5F 83655D23 DCA3AD96 1C62F356 208552BB 9ED52907 7096966D
      670C354E 4ABC9804 F1746C08 CA18217C 32905E46 2E36CE3B E39E772C
      180E8603 9B2783A2 EC07A28F B5C55DF0 6F4C52C9 DE2BCBF6 95581718
      3995497C EA956AE5 15D22618 98FA0510 15728E5A 8AAAC42D AD33170D
      04507A33 A85521AB DF1CBA64 ECFB8504 58DBEF0A 8AEA7157 5D060C7D
      B3970F85 A6E1E4C7 ABF5AE8C DB0933D7 1E8C94E0 4A25619D CEE3D226
      1AD2EE6B F12FFA06 D98A0864 D8760273 3EC86A64 521F2B18 177B200C
      BBE11757 7A615D6C 770988C0 BAD946E2 08E24FA0 74E5AB31 43DB5BFC
      E0FD108E 4B82D120 A9210801 1A723C12 A787E6D7 88719A10 BDBA5B26
      99C32718 6AF4E23C 1A946834 B6150BDA 2583E9CA 2AD44CE8 DBBBC2DB
      04DE8EF9 2E8EFC14 1FBECAA6 287C5947 4E6BC05D 99B2964F A090C3A2
      233BA186 515BE7ED 1F612970 CEE2D7AF B81BDD76 2170481C D0069127
      D5B05AA9 93B4EA98 8D8FDDC1 86FFB7DC 90A6C08F 4DF435C9 34028492
      36C3FAB4 D27C7026 C1D4DCB2 602646DE C9751E76 3DBA37BD F8FF9406
      AD9E530E E5DB382F 413001AE B06A53ED 9027D831 179727B0 865A8918
      DA3EDBEB CF9B14ED 44CE6CBA CED4BB1B DB7F1447 E6CC254B 33205151
      2BD7AF42 6FB8F401 378CD2BF 5983CA01 C64B92EC F032EA15 D1721D03
      F482D7CE 6E74FEF6 D55E702F 46980C82 B5A84031 900B1C9E 59E7C97F
      BEC7E8F3 23A97A7E 36CC88BE 0F1D45B7 FF585AC5 4BD407B2 2B4154AA
      CC8F6D7E BF48E1D8 14CC5ED2 0F8037E0 A79715EE F29BE328 06A1D58B
      B7C5DA76 F550AA3D 8A1FBFF0 EB19CCB1 A313D55C DA56C9EC 2EF29632
      387FE8D7 6E3C0468 043E8F66 3F4860EE 12BF2D5B 0B7474D6 E694F91E
      6DBE1159 74A3926F 12FEE5E4 38777CB6 A932DF8C D8BEC4D0 73B931BA
      3BC832B6 8D9DD300 741FA7BF 8AFC47ED 2576F693 6BA42466 3AAB639C
      5AE4F568 3423B474 2BF1C978 238F16CB E39D652D E3FDB8BE FC848AD9
      22222E04 A4037C07 13EB57A8 1A23F0C7 3473FC64 6CEA306B 4BCBC886
      2F8385DD FA9D4B7F A2C087E8 79683303 ED5BDD3A 062B3CF5 B3A278A6
      6D2A13F8 3F44F82D DF310EE0 74AB6A36 4597E899 A0255DC1 64F31CC5
      0846851D F9AB4819 5DED7EA1 B1D510BD 7EE74D73 FAF36BC3 1ECFA268
      359046F4 EB879F92 4009438B 481C6CD7 889A002E D5EE382B C9190DA6
      FC026E47 9558E447 5677E9AA 9E3050E2 765694DF C81F56E8 80B96E71
      60C980DD 98EDD3DF FFFFFFFF FFFFFFFF
    `),
        g: hex("13"),
        hash: "sha256"
      }
    };
    exports2.default = exports2.params;
  }
});

// node_modules/fast-srp-hap/lib/srp.js
var require_srp = __commonJS({
  "node_modules/fast-srp-hap/lib/srp.js"(exports2) {
    "use strict";
    var __importDefault2 = exports2 && exports2.__importDefault || function(mod) {
      return mod && mod.__esModule ? mod : { "default": mod };
    };
    Object.defineProperty(exports2, "__esModule", { value: true });
    exports2.SrpServer = exports2.SrpClient = exports2.SRP = void 0;
    var crypto_1 = __importDefault2(require("crypto"));
    var assert_1 = __importDefault2(require("assert"));
    var BigInteger = require_jsbn();
    var params_1 = require_params();
    var zero = new BigInteger(0, 10);
    function assert_(val, msg) {
      if (!val) {
        throw new Error(msg || "assertion");
      }
    }
    function assertIsBuffer(arg, argname = "arg") {
      assert_(Buffer.isBuffer(arg), `Type error: ${argname} must be a buffer`);
    }
    function assertIsBigInteger(arg, argname = "arg") {
      assert_(arg instanceof BigInteger, `Type error: ${argname} must be a BigInteger`);
    }
    function padTo(n, len) {
      assertIsBuffer(n, "n");
      const padding = len - n.length;
      assert_(padding > -1, "Negative padding.  Very uncomfortable.");
      const result = Buffer.alloc(len);
      result.fill(0, 0, padding);
      n.copy(result, padding);
      assert_1.default.strictEqual(result.length, len);
      return result;
    }
    function padToN(number, params) {
      assertIsBigInteger(number);
      const n = number.toString(16).length % 2 !== 0 ? "0" + number.toString(16) : number.toString(16);
      return padTo(Buffer.from(n, "hex"), params.N_length_bits / 8);
    }
    function getx(params, salt, I, P) {
      assertIsBuffer(salt, "salt (salt)");
      assertIsBuffer(I, "identity (I)");
      assertIsBuffer(P, "password (P)");
      const hashIP = crypto_1.default.createHash(params.hash).update(Buffer.concat([I, Buffer.from(":"), P])).digest();
      const hashX = crypto_1.default.createHash(params.hash).update(salt).update(hashIP).digest();
      return new BigInteger(hashX);
    }
    var SRP = class _SRP {
      /**
       * The verifier is calculated as described in Section 3 of [SRP-RFC].
       * We give the algorithm here for convenience.
       *
       * The verifier (v) is computed based on the salt (s), user name (I),
       * password (P), and group parameters (N, g).
       *
       *         x = H(s | H(I | ":" | P))
       *         v = g^x % N
       *
       * @param {object} params Group parameters, with .N, .g, .hash
       * @param {Buffer} salt
       * @param {Buffer} I User identity
       * @param {Buffer} P User password
       * @return {Buffer}
       */
      static computeVerifier(params, salt, I, P) {
        assertIsBuffer(salt, "salt (salt)");
        assertIsBuffer(I, "identity (I)");
        assertIsBuffer(P, "password (P)");
        const v_num = params.g.modPow(getx(params, salt, I, P), params.N);
        return v_num.toBuffer(params.N_length_bits / 8);
      }
      static genKey(bytes = 32, callback) {
        if (typeof bytes !== "number") {
          callback = bytes;
          bytes = 32;
        }
        if (!callback) {
          return new Promise((rs, rj) => _SRP.genKey(bytes, (err, data) => err ? rj(err) : rs(data)));
        }
        crypto_1.default.randomBytes(bytes, (err, buf) => {
          if (err) {
            return callback(err, null);
          }
          return callback(null, buf);
        });
      }
    };
    exports2.SRP = SRP;
    SRP.params = params_1.params;
    function getk(params) {
      const k_buf = crypto_1.default.createHash(params.hash).update(padToN(params.N, params)).update(padToN(params.g, params)).digest();
      return new BigInteger(k_buf);
    }
    function getB(params, k, v, b) {
      assertIsBigInteger(v);
      assertIsBigInteger(k);
      assertIsBigInteger(b);
      const r = k.multiply(v).add(params.g.modPow(b, params.N)).mod(params.N);
      return r.toBuffer(params.N_length_bits / 8);
    }
    function getA(params, a_num) {
      assertIsBigInteger(a_num);
      if (Math.ceil(a_num.toString(16).length / 2) < 32) {
        console.warn("getA: client key length %d is less than the recommended 256 bits", a_num.bitLength());
      }
      return params.g.modPow(a_num, params.N).toBuffer(params.N_length_bits / 8);
    }
    function getu(params, A, B) {
      assertIsBuffer(A, "A");
      assertIsBuffer(B, "B");
      const u_buf = crypto_1.default.createHash(params.hash).update(padTo(A, params.N_length_bits / 8)).update(padTo(B, params.N_length_bits / 8)).digest();
      return new BigInteger(u_buf);
    }
    function client_getS(params, k_num, x_num, a_num, B_num, u_num) {
      assertIsBigInteger(k_num);
      assertIsBigInteger(x_num);
      assertIsBigInteger(a_num);
      assertIsBigInteger(B_num);
      assertIsBigInteger(u_num);
      if (zero.compareTo(B_num) >= 0 || params.N.compareTo(B_num) <= 0) {
        throw new Error('invalid server-supplied "B", must be 1..N-1');
      }
      const S_num = B_num.subtract(k_num.multiply(params.g.modPow(x_num, params.N))).modPow(a_num.add(u_num.multiply(x_num)), params.N).mod(params.N);
      return S_num.toBuffer(params.N_length_bits / 8);
    }
    function server_getS(params, v_num, A_num, b_num, u_num) {
      assertIsBigInteger(v_num);
      assertIsBigInteger(A_num);
      assertIsBigInteger(b_num);
      assertIsBigInteger(u_num);
      if (zero.compareTo(A_num) >= 0 || params.N.compareTo(A_num) <= 0) {
        throw new Error('invalid client-supplied "A", must be 1..N-1');
      }
      const S_num = A_num.multiply(v_num.modPow(u_num, params.N)).modPow(b_num, params.N).mod(params.N);
      return S_num.toBuffer(params.N_length_bits / 8);
    }
    function getK(params, S_buf) {
      assertIsBuffer(S_buf, "S");
      if (params.hash === "sha1") {
        return Buffer.concat([
          crypto_1.default.createHash(params.hash).update(S_buf).update(Buffer.from([0, 0, 0, 0])).digest(),
          crypto_1.default.createHash(params.hash).update(S_buf).update(Buffer.from([0, 0, 0, 1])).digest()
        ]);
      } else {
        return crypto_1.default.createHash(params.hash).update(S_buf).digest();
      }
    }
    function getM1(params, u_buf, s_buf, A_buf, B_buf, K_buf) {
      if (arguments.length > 4) {
        assertIsBuffer(u_buf, "identity (I)");
        assertIsBuffer(s_buf, "salt (s)");
        assertIsBuffer(A_buf, "client public key (A)");
        assertIsBuffer(B_buf, "server public key (B)");
        assertIsBuffer(K_buf, "session key (K)");
        const hN = crypto_1.default.createHash(params.hash).update(params.N.toBuffer(true)).digest();
        const hG = crypto_1.default.createHash(params.hash).update(params.g.toBuffer(true)).digest();
        for (let i = 0; i < hN.length; i++) {
          hN[i] ^= hG[i];
        }
        const hU = crypto_1.default.createHash(params.hash).update(u_buf).digest();
        return crypto_1.default.createHash(params.hash).update(hN).update(hU).update(s_buf).update(A_buf).update(B_buf).update(K_buf).digest();
      } else {
        [A_buf, B_buf, s_buf] = [u_buf, s_buf, A_buf];
        assertIsBuffer(A_buf, "A");
        assertIsBuffer(B_buf, "B");
        assertIsBuffer(s_buf, "S");
        return crypto_1.default.createHash(params.hash).update(A_buf).update(B_buf).update(s_buf).digest();
      }
    }
    function getM2(params, A_buf, M1_buf, K_buf) {
      assertIsBuffer(A_buf, "A");
      assertIsBuffer(M1_buf, "M1");
      assertIsBuffer(K_buf, "K");
      return crypto_1.default.createHash(params.hash).update(A_buf).update(M1_buf).update(K_buf).digest();
    }
    function equal(buf1, buf2) {
      return buf1.toString("hex") === buf2.toString("hex");
    }
    var SrpClient = class {
      /**
       * Create an SRP client.
       *
       * @param {object} params Group parameters, with .N, .g, .hash
       * @param {Buffer} salt_buf User salt (from server)
       * @param {Buffer} identity_buf Identity/username
       * @param {Buffer} password_buf Password
       * @param {Buffer} secret1_buf Client private key {@see genKey}
       * @param {boolean} hap
       */
      constructor(params, salt_buf, identity_buf, password_buf, secret1_buf, hap = true) {
        assertIsBuffer(salt_buf, "salt (s)");
        assertIsBuffer(identity_buf, "identity (I)");
        assertIsBuffer(password_buf, "password (P)");
        assertIsBuffer(secret1_buf, "secret1");
        this._params = params;
        this._k = getk(params);
        this._x = getx(params, salt_buf, identity_buf, password_buf);
        this._a = new BigInteger(secret1_buf);
        if (hap) {
          this._I = identity_buf;
          this._s = salt_buf;
        }
        this._A = getA(params, this._a);
      }
      /**
       * Returns the client's public key (A).
       *
       * @return {Buffer}
       */
      computeA() {
        return this._A;
      }
      /**
       * Sets the server's public key (B).
       *
       * @param {Buffer} B_buf The server's public key
       */
      setB(B_buf) {
        const u_num = getu(this._params, this._A, B_buf);
        const S_buf_x = client_getS(this._params, this._k, this._x, this._a, new BigInteger(B_buf), u_num);
        this._K = getK(this._params, S_buf_x);
        this._u = u_num;
        this._S = S_buf_x;
        this._B = B_buf;
        if (this._I && this._s) {
          this._M1 = getM1(this._params, this._I, this._s, this._A, this._B, this._K);
        } else {
          this._M1 = getM1(this._params, this._A, this._B, this._S);
        }
        this._M2 = getM2(this._params, this._A, this._M1, this._K);
      }
      /**
       * Gets the M1 value.
       * This requires setting the server's public key {@see Client.setB}.
       *
       * @return {Buffer}
       */
      computeM1() {
        if (this._M1 === void 0) {
          throw new Error("incomplete protocol");
        }
        return this._M1;
      }
      /**
       * Checks the server was able to calculate M2.
       * This requires setting the server's public key {@see Client.setB}.
       *
       * @param M2 The server's M2 value
       */
      checkM2(M2) {
        if (!equal(this._M2, M2)) {
          throw new Error("server is not authentic");
        }
      }
      /**
       * Returns the shared session key.
       *
       * @return {Buffer}
       */
      computeK() {
        if (this._K === void 0) {
          throw new Error("incomplete protocol");
        }
        return this._K;
      }
    };
    exports2.SrpClient = SrpClient;
    var SrpServer = class {
      constructor(params, salt_buf, identity_buf, password_buf, secret2_buf) {
        this._params = params;
        this._k = getk(params);
        if (arguments.length > 3) {
          assertIsBuffer(salt_buf, "salt (salt)");
          assertIsBuffer(identity_buf, "identity (I)");
          assertIsBuffer(password_buf, "password (P)");
          assertIsBuffer(secret2_buf, "secret2");
          this._b = new BigInteger(secret2_buf);
          this._v = new BigInteger(SRP.computeVerifier(params, salt_buf, identity_buf, password_buf));
          this._I = identity_buf;
          this._s = salt_buf;
        } else if (salt_buf instanceof Buffer) {
          const verifier_buf = salt_buf;
          [secret2_buf, salt_buf, identity_buf, password_buf] = [identity_buf, void 0, void 0, void 0];
          assertIsBuffer(verifier_buf, "verifier (v)");
          assertIsBuffer(secret2_buf, "secret2");
          this._b = new BigInteger(secret2_buf);
          this._v = new BigInteger(verifier_buf);
        } else {
          const identity = salt_buf;
          [secret2_buf, salt_buf, identity_buf, password_buf] = [identity_buf, void 0, void 0, void 0];
          (0, assert_1.default)(identity.username instanceof Buffer || typeof identity.username === "string", "identity.username (I) must be a string or Buffer");
          assertIsBuffer(identity.salt, "identity.salt (s)");
          (0, assert_1.default)("password" in identity || "verifier" in identity, "identity requires a password or verifier");
          if ("verifier" in identity) {
            assertIsBuffer(identity.verifier, "identity.verifier (v)");
          } else {
            (0, assert_1.default)(identity.password instanceof Buffer || typeof identity.password === "string", "identity.password (p) must be a string or Buffer");
          }
          assertIsBuffer(secret2_buf, "secret2");
          const username = typeof identity.username === "string" ? Buffer.from(identity.username) : identity.username;
          this._b = new BigInteger(secret2_buf);
          if ("verifier" in identity) {
            this._v = new BigInteger(identity.verifier);
          } else {
            this._v = new BigInteger(SRP.computeVerifier(params, identity.salt, username, typeof identity.password === "string" ? Buffer.from(identity.password) : identity.password));
          }
          this._I = username;
          this._s = identity.salt;
        }
        this._b = this.deriveExponent(this._b, this._v);
        this._B = getB(params, this._k, this._v, this._b);
      }
      /**
       * Derives the server exponent used for B and S as H(PAD(b) | PAD(v)).
       *
       * @param {BigInteger} b Server secret input
       * @param {BigInteger} v Verifier
       * @return {BigInteger} Exponent
       */
      deriveExponent(b, v) {
        return new BigInteger(crypto_1.default.createHash("sha512").update(padToN(b, this._params)).update(padToN(v, this._params)).digest());
      }
      /**
       * Returns the server's public key (B).
       *
       * @return {Buffer}
       */
      computeB() {
        return this._B;
      }
      /**
       * Sets the client's public key (A).
       *
       * @param {Buffer} A The client's public key
       */
      setA(A) {
        const u_num = getu(this._params, A, this._B);
        const S_buf = server_getS(this._params, this._v, new BigInteger(A), this._b, u_num);
        this._K = getK(this._params, S_buf);
        this._u = u_num;
        this._S = S_buf;
        if (this._I && this._s) {
          this._M1 = getM1(this._params, this._I, this._s, A, this._B, this._K);
        } else {
          this._M1 = getM1(this._params, A, this._B, this._S);
        }
        this._M2 = getM2(this._params, A, this._M1, this._K);
      }
      /**
       * Checks the client was able to calculate M1.
       *
       * @param {Buffer} M1 The client's M1 value
       */
      checkM1(M1) {
        if (this._M1 === void 0) {
          throw new Error("incomplete protocol");
        }
        if (!equal(this._M1, M1)) {
          throw new Error("client did not use the same password");
        }
      }
      /**
       * Returns the shared session key.
       *
       * @return {Buffer}
       */
      computeK() {
        if (this._K === void 0) {
          throw new Error("incomplete protocol");
        }
        return this._K;
      }
      /**
       * Gets the M2 value.
       * This requires setting the client's public key {@see Server.setA}.
       *
       * @return {Buffer}
       */
      computeM2() {
        if (this._M2 === void 0) {
          throw new Error("incomplete protocol");
        }
        return this._M2;
      }
    };
    exports2.SrpServer = SrpServer;
  }
});

// node_modules/tweetnacl/nacl-fast.js
var require_nacl_fast = __commonJS({
  "node_modules/tweetnacl/nacl-fast.js"(exports2, module2) {
    (function(nacl) {
      "use strict";
      var gf = function(init) {
        var i, r = new Float64Array(16);
        if (init) for (i = 0; i < init.length; i++) r[i] = init[i];
        return r;
      };
      var randombytes = function() {
        throw new Error("no PRNG");
      };
      var _0 = new Uint8Array(16);
      var _9 = new Uint8Array(32);
      _9[0] = 9;
      var gf0 = gf(), gf1 = gf([1]), _121665 = gf([56129, 1]), D = gf([30883, 4953, 19914, 30187, 55467, 16705, 2637, 112, 59544, 30585, 16505, 36039, 65139, 11119, 27886, 20995]), D2 = gf([61785, 9906, 39828, 60374, 45398, 33411, 5274, 224, 53552, 61171, 33010, 6542, 64743, 22239, 55772, 9222]), X = gf([54554, 36645, 11616, 51542, 42930, 38181, 51040, 26924, 56412, 64982, 57905, 49316, 21502, 52590, 14035, 8553]), Y = gf([26200, 26214, 26214, 26214, 26214, 26214, 26214, 26214, 26214, 26214, 26214, 26214, 26214, 26214, 26214, 26214]), I = gf([41136, 18958, 6951, 50414, 58488, 44335, 6150, 12099, 55207, 15867, 153, 11085, 57099, 20417, 9344, 11139]);
      function ts64(x, i, h, l) {
        x[i] = h >> 24 & 255;
        x[i + 1] = h >> 16 & 255;
        x[i + 2] = h >> 8 & 255;
        x[i + 3] = h & 255;
        x[i + 4] = l >> 24 & 255;
        x[i + 5] = l >> 16 & 255;
        x[i + 6] = l >> 8 & 255;
        x[i + 7] = l & 255;
      }
      function vn(x, xi, y, yi, n) {
        var i, d = 0;
        for (i = 0; i < n; i++) d |= x[xi + i] ^ y[yi + i];
        return (1 & d - 1 >>> 8) - 1;
      }
      function crypto_verify_16(x, xi, y, yi) {
        return vn(x, xi, y, yi, 16);
      }
      function crypto_verify_32(x, xi, y, yi) {
        return vn(x, xi, y, yi, 32);
      }
      function core_salsa20(o, p, k, c) {
        var j0 = c[0] & 255 | (c[1] & 255) << 8 | (c[2] & 255) << 16 | (c[3] & 255) << 24, j1 = k[0] & 255 | (k[1] & 255) << 8 | (k[2] & 255) << 16 | (k[3] & 255) << 24, j2 = k[4] & 255 | (k[5] & 255) << 8 | (k[6] & 255) << 16 | (k[7] & 255) << 24, j3 = k[8] & 255 | (k[9] & 255) << 8 | (k[10] & 255) << 16 | (k[11] & 255) << 24, j4 = k[12] & 255 | (k[13] & 255) << 8 | (k[14] & 255) << 16 | (k[15] & 255) << 24, j5 = c[4] & 255 | (c[5] & 255) << 8 | (c[6] & 255) << 16 | (c[7] & 255) << 24, j6 = p[0] & 255 | (p[1] & 255) << 8 | (p[2] & 255) << 16 | (p[3] & 255) << 24, j7 = p[4] & 255 | (p[5] & 255) << 8 | (p[6] & 255) << 16 | (p[7] & 255) << 24, j8 = p[8] & 255 | (p[9] & 255) << 8 | (p[10] & 255) << 16 | (p[11] & 255) << 24, j9 = p[12] & 255 | (p[13] & 255) << 8 | (p[14] & 255) << 16 | (p[15] & 255) << 24, j10 = c[8] & 255 | (c[9] & 255) << 8 | (c[10] & 255) << 16 | (c[11] & 255) << 24, j11 = k[16] & 255 | (k[17] & 255) << 8 | (k[18] & 255) << 16 | (k[19] & 255) << 24, j12 = k[20] & 255 | (k[21] & 255) << 8 | (k[22] & 255) << 16 | (k[23] & 255) << 24, j13 = k[24] & 255 | (k[25] & 255) << 8 | (k[26] & 255) << 16 | (k[27] & 255) << 24, j14 = k[28] & 255 | (k[29] & 255) << 8 | (k[30] & 255) << 16 | (k[31] & 255) << 24, j15 = c[12] & 255 | (c[13] & 255) << 8 | (c[14] & 255) << 16 | (c[15] & 255) << 24;
        var x0 = j0, x1 = j1, x2 = j2, x3 = j3, x4 = j4, x5 = j5, x6 = j6, x7 = j7, x8 = j8, x9 = j9, x10 = j10, x11 = j11, x12 = j12, x13 = j13, x14 = j14, x15 = j15, u;
        for (var i = 0; i < 20; i += 2) {
          u = x0 + x12 | 0;
          x4 ^= u << 7 | u >>> 32 - 7;
          u = x4 + x0 | 0;
          x8 ^= u << 9 | u >>> 32 - 9;
          u = x8 + x4 | 0;
          x12 ^= u << 13 | u >>> 32 - 13;
          u = x12 + x8 | 0;
          x0 ^= u << 18 | u >>> 32 - 18;
          u = x5 + x1 | 0;
          x9 ^= u << 7 | u >>> 32 - 7;
          u = x9 + x5 | 0;
          x13 ^= u << 9 | u >>> 32 - 9;
          u = x13 + x9 | 0;
          x1 ^= u << 13 | u >>> 32 - 13;
          u = x1 + x13 | 0;
          x5 ^= u << 18 | u >>> 32 - 18;
          u = x10 + x6 | 0;
          x14 ^= u << 7 | u >>> 32 - 7;
          u = x14 + x10 | 0;
          x2 ^= u << 9 | u >>> 32 - 9;
          u = x2 + x14 | 0;
          x6 ^= u << 13 | u >>> 32 - 13;
          u = x6 + x2 | 0;
          x10 ^= u << 18 | u >>> 32 - 18;
          u = x15 + x11 | 0;
          x3 ^= u << 7 | u >>> 32 - 7;
          u = x3 + x15 | 0;
          x7 ^= u << 9 | u >>> 32 - 9;
          u = x7 + x3 | 0;
          x11 ^= u << 13 | u >>> 32 - 13;
          u = x11 + x7 | 0;
          x15 ^= u << 18 | u >>> 32 - 18;
          u = x0 + x3 | 0;
          x1 ^= u << 7 | u >>> 32 - 7;
          u = x1 + x0 | 0;
          x2 ^= u << 9 | u >>> 32 - 9;
          u = x2 + x1 | 0;
          x3 ^= u << 13 | u >>> 32 - 13;
          u = x3 + x2 | 0;
          x0 ^= u << 18 | u >>> 32 - 18;
          u = x5 + x4 | 0;
          x6 ^= u << 7 | u >>> 32 - 7;
          u = x6 + x5 | 0;
          x7 ^= u << 9 | u >>> 32 - 9;
          u = x7 + x6 | 0;
          x4 ^= u << 13 | u >>> 32 - 13;
          u = x4 + x7 | 0;
          x5 ^= u << 18 | u >>> 32 - 18;
          u = x10 + x9 | 0;
          x11 ^= u << 7 | u >>> 32 - 7;
          u = x11 + x10 | 0;
          x8 ^= u << 9 | u >>> 32 - 9;
          u = x8 + x11 | 0;
          x9 ^= u << 13 | u >>> 32 - 13;
          u = x9 + x8 | 0;
          x10 ^= u << 18 | u >>> 32 - 18;
          u = x15 + x14 | 0;
          x12 ^= u << 7 | u >>> 32 - 7;
          u = x12 + x15 | 0;
          x13 ^= u << 9 | u >>> 32 - 9;
          u = x13 + x12 | 0;
          x14 ^= u << 13 | u >>> 32 - 13;
          u = x14 + x13 | 0;
          x15 ^= u << 18 | u >>> 32 - 18;
        }
        x0 = x0 + j0 | 0;
        x1 = x1 + j1 | 0;
        x2 = x2 + j2 | 0;
        x3 = x3 + j3 | 0;
        x4 = x4 + j4 | 0;
        x5 = x5 + j5 | 0;
        x6 = x6 + j6 | 0;
        x7 = x7 + j7 | 0;
        x8 = x8 + j8 | 0;
        x9 = x9 + j9 | 0;
        x10 = x10 + j10 | 0;
        x11 = x11 + j11 | 0;
        x12 = x12 + j12 | 0;
        x13 = x13 + j13 | 0;
        x14 = x14 + j14 | 0;
        x15 = x15 + j15 | 0;
        o[0] = x0 >>> 0 & 255;
        o[1] = x0 >>> 8 & 255;
        o[2] = x0 >>> 16 & 255;
        o[3] = x0 >>> 24 & 255;
        o[4] = x1 >>> 0 & 255;
        o[5] = x1 >>> 8 & 255;
        o[6] = x1 >>> 16 & 255;
        o[7] = x1 >>> 24 & 255;
        o[8] = x2 >>> 0 & 255;
        o[9] = x2 >>> 8 & 255;
        o[10] = x2 >>> 16 & 255;
        o[11] = x2 >>> 24 & 255;
        o[12] = x3 >>> 0 & 255;
        o[13] = x3 >>> 8 & 255;
        o[14] = x3 >>> 16 & 255;
        o[15] = x3 >>> 24 & 255;
        o[16] = x4 >>> 0 & 255;
        o[17] = x4 >>> 8 & 255;
        o[18] = x4 >>> 16 & 255;
        o[19] = x4 >>> 24 & 255;
        o[20] = x5 >>> 0 & 255;
        o[21] = x5 >>> 8 & 255;
        o[22] = x5 >>> 16 & 255;
        o[23] = x5 >>> 24 & 255;
        o[24] = x6 >>> 0 & 255;
        o[25] = x6 >>> 8 & 255;
        o[26] = x6 >>> 16 & 255;
        o[27] = x6 >>> 24 & 255;
        o[28] = x7 >>> 0 & 255;
        o[29] = x7 >>> 8 & 255;
        o[30] = x7 >>> 16 & 255;
        o[31] = x7 >>> 24 & 255;
        o[32] = x8 >>> 0 & 255;
        o[33] = x8 >>> 8 & 255;
        o[34] = x8 >>> 16 & 255;
        o[35] = x8 >>> 24 & 255;
        o[36] = x9 >>> 0 & 255;
        o[37] = x9 >>> 8 & 255;
        o[38] = x9 >>> 16 & 255;
        o[39] = x9 >>> 24 & 255;
        o[40] = x10 >>> 0 & 255;
        o[41] = x10 >>> 8 & 255;
        o[42] = x10 >>> 16 & 255;
        o[43] = x10 >>> 24 & 255;
        o[44] = x11 >>> 0 & 255;
        o[45] = x11 >>> 8 & 255;
        o[46] = x11 >>> 16 & 255;
        o[47] = x11 >>> 24 & 255;
        o[48] = x12 >>> 0 & 255;
        o[49] = x12 >>> 8 & 255;
        o[50] = x12 >>> 16 & 255;
        o[51] = x12 >>> 24 & 255;
        o[52] = x13 >>> 0 & 255;
        o[53] = x13 >>> 8 & 255;
        o[54] = x13 >>> 16 & 255;
        o[55] = x13 >>> 24 & 255;
        o[56] = x14 >>> 0 & 255;
        o[57] = x14 >>> 8 & 255;
        o[58] = x14 >>> 16 & 255;
        o[59] = x14 >>> 24 & 255;
        o[60] = x15 >>> 0 & 255;
        o[61] = x15 >>> 8 & 255;
        o[62] = x15 >>> 16 & 255;
        o[63] = x15 >>> 24 & 255;
      }
      function core_hsalsa20(o, p, k, c) {
        var j0 = c[0] & 255 | (c[1] & 255) << 8 | (c[2] & 255) << 16 | (c[3] & 255) << 24, j1 = k[0] & 255 | (k[1] & 255) << 8 | (k[2] & 255) << 16 | (k[3] & 255) << 24, j2 = k[4] & 255 | (k[5] & 255) << 8 | (k[6] & 255) << 16 | (k[7] & 255) << 24, j3 = k[8] & 255 | (k[9] & 255) << 8 | (k[10] & 255) << 16 | (k[11] & 255) << 24, j4 = k[12] & 255 | (k[13] & 255) << 8 | (k[14] & 255) << 16 | (k[15] & 255) << 24, j5 = c[4] & 255 | (c[5] & 255) << 8 | (c[6] & 255) << 16 | (c[7] & 255) << 24, j6 = p[0] & 255 | (p[1] & 255) << 8 | (p[2] & 255) << 16 | (p[3] & 255) << 24, j7 = p[4] & 255 | (p[5] & 255) << 8 | (p[6] & 255) << 16 | (p[7] & 255) << 24, j8 = p[8] & 255 | (p[9] & 255) << 8 | (p[10] & 255) << 16 | (p[11] & 255) << 24, j9 = p[12] & 255 | (p[13] & 255) << 8 | (p[14] & 255) << 16 | (p[15] & 255) << 24, j10 = c[8] & 255 | (c[9] & 255) << 8 | (c[10] & 255) << 16 | (c[11] & 255) << 24, j11 = k[16] & 255 | (k[17] & 255) << 8 | (k[18] & 255) << 16 | (k[19] & 255) << 24, j12 = k[20] & 255 | (k[21] & 255) << 8 | (k[22] & 255) << 16 | (k[23] & 255) << 24, j13 = k[24] & 255 | (k[25] & 255) << 8 | (k[26] & 255) << 16 | (k[27] & 255) << 24, j14 = k[28] & 255 | (k[29] & 255) << 8 | (k[30] & 255) << 16 | (k[31] & 255) << 24, j15 = c[12] & 255 | (c[13] & 255) << 8 | (c[14] & 255) << 16 | (c[15] & 255) << 24;
        var x0 = j0, x1 = j1, x2 = j2, x3 = j3, x4 = j4, x5 = j5, x6 = j6, x7 = j7, x8 = j8, x9 = j9, x10 = j10, x11 = j11, x12 = j12, x13 = j13, x14 = j14, x15 = j15, u;
        for (var i = 0; i < 20; i += 2) {
          u = x0 + x12 | 0;
          x4 ^= u << 7 | u >>> 32 - 7;
          u = x4 + x0 | 0;
          x8 ^= u << 9 | u >>> 32 - 9;
          u = x8 + x4 | 0;
          x12 ^= u << 13 | u >>> 32 - 13;
          u = x12 + x8 | 0;
          x0 ^= u << 18 | u >>> 32 - 18;
          u = x5 + x1 | 0;
          x9 ^= u << 7 | u >>> 32 - 7;
          u = x9 + x5 | 0;
          x13 ^= u << 9 | u >>> 32 - 9;
          u = x13 + x9 | 0;
          x1 ^= u << 13 | u >>> 32 - 13;
          u = x1 + x13 | 0;
          x5 ^= u << 18 | u >>> 32 - 18;
          u = x10 + x6 | 0;
          x14 ^= u << 7 | u >>> 32 - 7;
          u = x14 + x10 | 0;
          x2 ^= u << 9 | u >>> 32 - 9;
          u = x2 + x14 | 0;
          x6 ^= u << 13 | u >>> 32 - 13;
          u = x6 + x2 | 0;
          x10 ^= u << 18 | u >>> 32 - 18;
          u = x15 + x11 | 0;
          x3 ^= u << 7 | u >>> 32 - 7;
          u = x3 + x15 | 0;
          x7 ^= u << 9 | u >>> 32 - 9;
          u = x7 + x3 | 0;
          x11 ^= u << 13 | u >>> 32 - 13;
          u = x11 + x7 | 0;
          x15 ^= u << 18 | u >>> 32 - 18;
          u = x0 + x3 | 0;
          x1 ^= u << 7 | u >>> 32 - 7;
          u = x1 + x0 | 0;
          x2 ^= u << 9 | u >>> 32 - 9;
          u = x2 + x1 | 0;
          x3 ^= u << 13 | u >>> 32 - 13;
          u = x3 + x2 | 0;
          x0 ^= u << 18 | u >>> 32 - 18;
          u = x5 + x4 | 0;
          x6 ^= u << 7 | u >>> 32 - 7;
          u = x6 + x5 | 0;
          x7 ^= u << 9 | u >>> 32 - 9;
          u = x7 + x6 | 0;
          x4 ^= u << 13 | u >>> 32 - 13;
          u = x4 + x7 | 0;
          x5 ^= u << 18 | u >>> 32 - 18;
          u = x10 + x9 | 0;
          x11 ^= u << 7 | u >>> 32 - 7;
          u = x11 + x10 | 0;
          x8 ^= u << 9 | u >>> 32 - 9;
          u = x8 + x11 | 0;
          x9 ^= u << 13 | u >>> 32 - 13;
          u = x9 + x8 | 0;
          x10 ^= u << 18 | u >>> 32 - 18;
          u = x15 + x14 | 0;
          x12 ^= u << 7 | u >>> 32 - 7;
          u = x12 + x15 | 0;
          x13 ^= u << 9 | u >>> 32 - 9;
          u = x13 + x12 | 0;
          x14 ^= u << 13 | u >>> 32 - 13;
          u = x14 + x13 | 0;
          x15 ^= u << 18 | u >>> 32 - 18;
        }
        o[0] = x0 >>> 0 & 255;
        o[1] = x0 >>> 8 & 255;
        o[2] = x0 >>> 16 & 255;
        o[3] = x0 >>> 24 & 255;
        o[4] = x5 >>> 0 & 255;
        o[5] = x5 >>> 8 & 255;
        o[6] = x5 >>> 16 & 255;
        o[7] = x5 >>> 24 & 255;
        o[8] = x10 >>> 0 & 255;
        o[9] = x10 >>> 8 & 255;
        o[10] = x10 >>> 16 & 255;
        o[11] = x10 >>> 24 & 255;
        o[12] = x15 >>> 0 & 255;
        o[13] = x15 >>> 8 & 255;
        o[14] = x15 >>> 16 & 255;
        o[15] = x15 >>> 24 & 255;
        o[16] = x6 >>> 0 & 255;
        o[17] = x6 >>> 8 & 255;
        o[18] = x6 >>> 16 & 255;
        o[19] = x6 >>> 24 & 255;
        o[20] = x7 >>> 0 & 255;
        o[21] = x7 >>> 8 & 255;
        o[22] = x7 >>> 16 & 255;
        o[23] = x7 >>> 24 & 255;
        o[24] = x8 >>> 0 & 255;
        o[25] = x8 >>> 8 & 255;
        o[26] = x8 >>> 16 & 255;
        o[27] = x8 >>> 24 & 255;
        o[28] = x9 >>> 0 & 255;
        o[29] = x9 >>> 8 & 255;
        o[30] = x9 >>> 16 & 255;
        o[31] = x9 >>> 24 & 255;
      }
      function crypto_core_salsa20(out, inp, k, c) {
        core_salsa20(out, inp, k, c);
      }
      function crypto_core_hsalsa20(out, inp, k, c) {
        core_hsalsa20(out, inp, k, c);
      }
      var sigma = new Uint8Array([101, 120, 112, 97, 110, 100, 32, 51, 50, 45, 98, 121, 116, 101, 32, 107]);
      function crypto_stream_salsa20_xor(c, cpos, m, mpos, b, n, k) {
        var z = new Uint8Array(16), x = new Uint8Array(64);
        var u, i;
        for (i = 0; i < 16; i++) z[i] = 0;
        for (i = 0; i < 8; i++) z[i] = n[i];
        while (b >= 64) {
          crypto_core_salsa20(x, z, k, sigma);
          for (i = 0; i < 64; i++) c[cpos + i] = m[mpos + i] ^ x[i];
          u = 1;
          for (i = 8; i < 16; i++) {
            u = u + (z[i] & 255) | 0;
            z[i] = u & 255;
            u >>>= 8;
          }
          b -= 64;
          cpos += 64;
          mpos += 64;
        }
        if (b > 0) {
          crypto_core_salsa20(x, z, k, sigma);
          for (i = 0; i < b; i++) c[cpos + i] = m[mpos + i] ^ x[i];
        }
        return 0;
      }
      function crypto_stream_salsa20(c, cpos, b, n, k) {
        var z = new Uint8Array(16), x = new Uint8Array(64);
        var u, i;
        for (i = 0; i < 16; i++) z[i] = 0;
        for (i = 0; i < 8; i++) z[i] = n[i];
        while (b >= 64) {
          crypto_core_salsa20(x, z, k, sigma);
          for (i = 0; i < 64; i++) c[cpos + i] = x[i];
          u = 1;
          for (i = 8; i < 16; i++) {
            u = u + (z[i] & 255) | 0;
            z[i] = u & 255;
            u >>>= 8;
          }
          b -= 64;
          cpos += 64;
        }
        if (b > 0) {
          crypto_core_salsa20(x, z, k, sigma);
          for (i = 0; i < b; i++) c[cpos + i] = x[i];
        }
        return 0;
      }
      function crypto_stream(c, cpos, d, n, k) {
        var s = new Uint8Array(32);
        crypto_core_hsalsa20(s, n, k, sigma);
        var sn = new Uint8Array(8);
        for (var i = 0; i < 8; i++) sn[i] = n[i + 16];
        return crypto_stream_salsa20(c, cpos, d, sn, s);
      }
      function crypto_stream_xor(c, cpos, m, mpos, d, n, k) {
        var s = new Uint8Array(32);
        crypto_core_hsalsa20(s, n, k, sigma);
        var sn = new Uint8Array(8);
        for (var i = 0; i < 8; i++) sn[i] = n[i + 16];
        return crypto_stream_salsa20_xor(c, cpos, m, mpos, d, sn, s);
      }
      var poly1305 = function(key) {
        this.buffer = new Uint8Array(16);
        this.r = new Uint16Array(10);
        this.h = new Uint16Array(10);
        this.pad = new Uint16Array(8);
        this.leftover = 0;
        this.fin = 0;
        var t0, t1, t2, t3, t4, t5, t6, t7;
        t0 = key[0] & 255 | (key[1] & 255) << 8;
        this.r[0] = t0 & 8191;
        t1 = key[2] & 255 | (key[3] & 255) << 8;
        this.r[1] = (t0 >>> 13 | t1 << 3) & 8191;
        t2 = key[4] & 255 | (key[5] & 255) << 8;
        this.r[2] = (t1 >>> 10 | t2 << 6) & 7939;
        t3 = key[6] & 255 | (key[7] & 255) << 8;
        this.r[3] = (t2 >>> 7 | t3 << 9) & 8191;
        t4 = key[8] & 255 | (key[9] & 255) << 8;
        this.r[4] = (t3 >>> 4 | t4 << 12) & 255;
        this.r[5] = t4 >>> 1 & 8190;
        t5 = key[10] & 255 | (key[11] & 255) << 8;
        this.r[6] = (t4 >>> 14 | t5 << 2) & 8191;
        t6 = key[12] & 255 | (key[13] & 255) << 8;
        this.r[7] = (t5 >>> 11 | t6 << 5) & 8065;
        t7 = key[14] & 255 | (key[15] & 255) << 8;
        this.r[8] = (t6 >>> 8 | t7 << 8) & 8191;
        this.r[9] = t7 >>> 5 & 127;
        this.pad[0] = key[16] & 255 | (key[17] & 255) << 8;
        this.pad[1] = key[18] & 255 | (key[19] & 255) << 8;
        this.pad[2] = key[20] & 255 | (key[21] & 255) << 8;
        this.pad[3] = key[22] & 255 | (key[23] & 255) << 8;
        this.pad[4] = key[24] & 255 | (key[25] & 255) << 8;
        this.pad[5] = key[26] & 255 | (key[27] & 255) << 8;
        this.pad[6] = key[28] & 255 | (key[29] & 255) << 8;
        this.pad[7] = key[30] & 255 | (key[31] & 255) << 8;
      };
      poly1305.prototype.blocks = function(m, mpos, bytes) {
        var hibit = this.fin ? 0 : 1 << 11;
        var t0, t1, t2, t3, t4, t5, t6, t7, c;
        var d0, d1, d2, d3, d4, d5, d6, d7, d8, d9;
        var h0 = this.h[0], h1 = this.h[1], h2 = this.h[2], h3 = this.h[3], h4 = this.h[4], h5 = this.h[5], h6 = this.h[6], h7 = this.h[7], h8 = this.h[8], h9 = this.h[9];
        var r0 = this.r[0], r1 = this.r[1], r2 = this.r[2], r3 = this.r[3], r4 = this.r[4], r5 = this.r[5], r6 = this.r[6], r7 = this.r[7], r8 = this.r[8], r9 = this.r[9];
        while (bytes >= 16) {
          t0 = m[mpos + 0] & 255 | (m[mpos + 1] & 255) << 8;
          h0 += t0 & 8191;
          t1 = m[mpos + 2] & 255 | (m[mpos + 3] & 255) << 8;
          h1 += (t0 >>> 13 | t1 << 3) & 8191;
          t2 = m[mpos + 4] & 255 | (m[mpos + 5] & 255) << 8;
          h2 += (t1 >>> 10 | t2 << 6) & 8191;
          t3 = m[mpos + 6] & 255 | (m[mpos + 7] & 255) << 8;
          h3 += (t2 >>> 7 | t3 << 9) & 8191;
          t4 = m[mpos + 8] & 255 | (m[mpos + 9] & 255) << 8;
          h4 += (t3 >>> 4 | t4 << 12) & 8191;
          h5 += t4 >>> 1 & 8191;
          t5 = m[mpos + 10] & 255 | (m[mpos + 11] & 255) << 8;
          h6 += (t4 >>> 14 | t5 << 2) & 8191;
          t6 = m[mpos + 12] & 255 | (m[mpos + 13] & 255) << 8;
          h7 += (t5 >>> 11 | t6 << 5) & 8191;
          t7 = m[mpos + 14] & 255 | (m[mpos + 15] & 255) << 8;
          h8 += (t6 >>> 8 | t7 << 8) & 8191;
          h9 += t7 >>> 5 | hibit;
          c = 0;
          d0 = c;
          d0 += h0 * r0;
          d0 += h1 * (5 * r9);
          d0 += h2 * (5 * r8);
          d0 += h3 * (5 * r7);
          d0 += h4 * (5 * r6);
          c = d0 >>> 13;
          d0 &= 8191;
          d0 += h5 * (5 * r5);
          d0 += h6 * (5 * r4);
          d0 += h7 * (5 * r3);
          d0 += h8 * (5 * r2);
          d0 += h9 * (5 * r1);
          c += d0 >>> 13;
          d0 &= 8191;
          d1 = c;
          d1 += h0 * r1;
          d1 += h1 * r0;
          d1 += h2 * (5 * r9);
          d1 += h3 * (5 * r8);
          d1 += h4 * (5 * r7);
          c = d1 >>> 13;
          d1 &= 8191;
          d1 += h5 * (5 * r6);
          d1 += h6 * (5 * r5);
          d1 += h7 * (5 * r4);
          d1 += h8 * (5 * r3);
          d1 += h9 * (5 * r2);
          c += d1 >>> 13;
          d1 &= 8191;
          d2 = c;
          d2 += h0 * r2;
          d2 += h1 * r1;
          d2 += h2 * r0;
          d2 += h3 * (5 * r9);
          d2 += h4 * (5 * r8);
          c = d2 >>> 13;
          d2 &= 8191;
          d2 += h5 * (5 * r7);
          d2 += h6 * (5 * r6);
          d2 += h7 * (5 * r5);
          d2 += h8 * (5 * r4);
          d2 += h9 * (5 * r3);
          c += d2 >>> 13;
          d2 &= 8191;
          d3 = c;
          d3 += h0 * r3;
          d3 += h1 * r2;
          d3 += h2 * r1;
          d3 += h3 * r0;
          d3 += h4 * (5 * r9);
          c = d3 >>> 13;
          d3 &= 8191;
          d3 += h5 * (5 * r8);
          d3 += h6 * (5 * r7);
          d3 += h7 * (5 * r6);
          d3 += h8 * (5 * r5);
          d3 += h9 * (5 * r4);
          c += d3 >>> 13;
          d3 &= 8191;
          d4 = c;
          d4 += h0 * r4;
          d4 += h1 * r3;
          d4 += h2 * r2;
          d4 += h3 * r1;
          d4 += h4 * r0;
          c = d4 >>> 13;
          d4 &= 8191;
          d4 += h5 * (5 * r9);
          d4 += h6 * (5 * r8);
          d4 += h7 * (5 * r7);
          d4 += h8 * (5 * r6);
          d4 += h9 * (5 * r5);
          c += d4 >>> 13;
          d4 &= 8191;
          d5 = c;
          d5 += h0 * r5;
          d5 += h1 * r4;
          d5 += h2 * r3;
          d5 += h3 * r2;
          d5 += h4 * r1;
          c = d5 >>> 13;
          d5 &= 8191;
          d5 += h5 * r0;
          d5 += h6 * (5 * r9);
          d5 += h7 * (5 * r8);
          d5 += h8 * (5 * r7);
          d5 += h9 * (5 * r6);
          c += d5 >>> 13;
          d5 &= 8191;
          d6 = c;
          d6 += h0 * r6;
          d6 += h1 * r5;
          d6 += h2 * r4;
          d6 += h3 * r3;
          d6 += h4 * r2;
          c = d6 >>> 13;
          d6 &= 8191;
          d6 += h5 * r1;
          d6 += h6 * r0;
          d6 += h7 * (5 * r9);
          d6 += h8 * (5 * r8);
          d6 += h9 * (5 * r7);
          c += d6 >>> 13;
          d6 &= 8191;
          d7 = c;
          d7 += h0 * r7;
          d7 += h1 * r6;
          d7 += h2 * r5;
          d7 += h3 * r4;
          d7 += h4 * r3;
          c = d7 >>> 13;
          d7 &= 8191;
          d7 += h5 * r2;
          d7 += h6 * r1;
          d7 += h7 * r0;
          d7 += h8 * (5 * r9);
          d7 += h9 * (5 * r8);
          c += d7 >>> 13;
          d7 &= 8191;
          d8 = c;
          d8 += h0 * r8;
          d8 += h1 * r7;
          d8 += h2 * r6;
          d8 += h3 * r5;
          d8 += h4 * r4;
          c = d8 >>> 13;
          d8 &= 8191;
          d8 += h5 * r3;
          d8 += h6 * r2;
          d8 += h7 * r1;
          d8 += h8 * r0;
          d8 += h9 * (5 * r9);
          c += d8 >>> 13;
          d8 &= 8191;
          d9 = c;
          d9 += h0 * r9;
          d9 += h1 * r8;
          d9 += h2 * r7;
          d9 += h3 * r6;
          d9 += h4 * r5;
          c = d9 >>> 13;
          d9 &= 8191;
          d9 += h5 * r4;
          d9 += h6 * r3;
          d9 += h7 * r2;
          d9 += h8 * r1;
          d9 += h9 * r0;
          c += d9 >>> 13;
          d9 &= 8191;
          c = (c << 2) + c | 0;
          c = c + d0 | 0;
          d0 = c & 8191;
          c = c >>> 13;
          d1 += c;
          h0 = d0;
          h1 = d1;
          h2 = d2;
          h3 = d3;
          h4 = d4;
          h5 = d5;
          h6 = d6;
          h7 = d7;
          h8 = d8;
          h9 = d9;
          mpos += 16;
          bytes -= 16;
        }
        this.h[0] = h0;
        this.h[1] = h1;
        this.h[2] = h2;
        this.h[3] = h3;
        this.h[4] = h4;
        this.h[5] = h5;
        this.h[6] = h6;
        this.h[7] = h7;
        this.h[8] = h8;
        this.h[9] = h9;
      };
      poly1305.prototype.finish = function(mac, macpos) {
        var g = new Uint16Array(10);
        var c, mask, f, i;
        if (this.leftover) {
          i = this.leftover;
          this.buffer[i++] = 1;
          for (; i < 16; i++) this.buffer[i] = 0;
          this.fin = 1;
          this.blocks(this.buffer, 0, 16);
        }
        c = this.h[1] >>> 13;
        this.h[1] &= 8191;
        for (i = 2; i < 10; i++) {
          this.h[i] += c;
          c = this.h[i] >>> 13;
          this.h[i] &= 8191;
        }
        this.h[0] += c * 5;
        c = this.h[0] >>> 13;
        this.h[0] &= 8191;
        this.h[1] += c;
        c = this.h[1] >>> 13;
        this.h[1] &= 8191;
        this.h[2] += c;
        g[0] = this.h[0] + 5;
        c = g[0] >>> 13;
        g[0] &= 8191;
        for (i = 1; i < 10; i++) {
          g[i] = this.h[i] + c;
          c = g[i] >>> 13;
          g[i] &= 8191;
        }
        g[9] -= 1 << 13;
        mask = (c ^ 1) - 1;
        for (i = 0; i < 10; i++) g[i] &= mask;
        mask = ~mask;
        for (i = 0; i < 10; i++) this.h[i] = this.h[i] & mask | g[i];
        this.h[0] = (this.h[0] | this.h[1] << 13) & 65535;
        this.h[1] = (this.h[1] >>> 3 | this.h[2] << 10) & 65535;
        this.h[2] = (this.h[2] >>> 6 | this.h[3] << 7) & 65535;
        this.h[3] = (this.h[3] >>> 9 | this.h[4] << 4) & 65535;
        this.h[4] = (this.h[4] >>> 12 | this.h[5] << 1 | this.h[6] << 14) & 65535;
        this.h[5] = (this.h[6] >>> 2 | this.h[7] << 11) & 65535;
        this.h[6] = (this.h[7] >>> 5 | this.h[8] << 8) & 65535;
        this.h[7] = (this.h[8] >>> 8 | this.h[9] << 5) & 65535;
        f = this.h[0] + this.pad[0];
        this.h[0] = f & 65535;
        for (i = 1; i < 8; i++) {
          f = (this.h[i] + this.pad[i] | 0) + (f >>> 16) | 0;
          this.h[i] = f & 65535;
        }
        mac[macpos + 0] = this.h[0] >>> 0 & 255;
        mac[macpos + 1] = this.h[0] >>> 8 & 255;
        mac[macpos + 2] = this.h[1] >>> 0 & 255;
        mac[macpos + 3] = this.h[1] >>> 8 & 255;
        mac[macpos + 4] = this.h[2] >>> 0 & 255;
        mac[macpos + 5] = this.h[2] >>> 8 & 255;
        mac[macpos + 6] = this.h[3] >>> 0 & 255;
        mac[macpos + 7] = this.h[3] >>> 8 & 255;
        mac[macpos + 8] = this.h[4] >>> 0 & 255;
        mac[macpos + 9] = this.h[4] >>> 8 & 255;
        mac[macpos + 10] = this.h[5] >>> 0 & 255;
        mac[macpos + 11] = this.h[5] >>> 8 & 255;
        mac[macpos + 12] = this.h[6] >>> 0 & 255;
        mac[macpos + 13] = this.h[6] >>> 8 & 255;
        mac[macpos + 14] = this.h[7] >>> 0 & 255;
        mac[macpos + 15] = this.h[7] >>> 8 & 255;
      };
      poly1305.prototype.update = function(m, mpos, bytes) {
        var i, want;
        if (this.leftover) {
          want = 16 - this.leftover;
          if (want > bytes)
            want = bytes;
          for (i = 0; i < want; i++)
            this.buffer[this.leftover + i] = m[mpos + i];
          bytes -= want;
          mpos += want;
          this.leftover += want;
          if (this.leftover < 16)
            return;
          this.blocks(this.buffer, 0, 16);
          this.leftover = 0;
        }
        if (bytes >= 16) {
          want = bytes - bytes % 16;
          this.blocks(m, mpos, want);
          mpos += want;
          bytes -= want;
        }
        if (bytes) {
          for (i = 0; i < bytes; i++)
            this.buffer[this.leftover + i] = m[mpos + i];
          this.leftover += bytes;
        }
      };
      function crypto_onetimeauth(out, outpos, m, mpos, n, k) {
        var s = new poly1305(k);
        s.update(m, mpos, n);
        s.finish(out, outpos);
        return 0;
      }
      function crypto_onetimeauth_verify(h, hpos, m, mpos, n, k) {
        var x = new Uint8Array(16);
        crypto_onetimeauth(x, 0, m, mpos, n, k);
        return crypto_verify_16(h, hpos, x, 0);
      }
      function crypto_secretbox(c, m, d, n, k) {
        var i;
        if (d < 32) return -1;
        crypto_stream_xor(c, 0, m, 0, d, n, k);
        crypto_onetimeauth(c, 16, c, 32, d - 32, c);
        for (i = 0; i < 16; i++) c[i] = 0;
        return 0;
      }
      function crypto_secretbox_open(m, c, d, n, k) {
        var i;
        var x = new Uint8Array(32);
        if (d < 32) return -1;
        crypto_stream(x, 0, 32, n, k);
        if (crypto_onetimeauth_verify(c, 16, c, 32, d - 32, x) !== 0) return -1;
        crypto_stream_xor(m, 0, c, 0, d, n, k);
        for (i = 0; i < 32; i++) m[i] = 0;
        return 0;
      }
      function set25519(r, a) {
        var i;
        for (i = 0; i < 16; i++) r[i] = a[i] | 0;
      }
      function car25519(o) {
        var i, v, c = 1;
        for (i = 0; i < 16; i++) {
          v = o[i] + c + 65535;
          c = Math.floor(v / 65536);
          o[i] = v - c * 65536;
        }
        o[0] += c - 1 + 37 * (c - 1);
      }
      function sel25519(p, q, b) {
        var t, c = ~(b - 1);
        for (var i = 0; i < 16; i++) {
          t = c & (p[i] ^ q[i]);
          p[i] ^= t;
          q[i] ^= t;
        }
      }
      function pack25519(o, n) {
        var i, j, b;
        var m = gf(), t = gf();
        for (i = 0; i < 16; i++) t[i] = n[i];
        car25519(t);
        car25519(t);
        car25519(t);
        for (j = 0; j < 2; j++) {
          m[0] = t[0] - 65517;
          for (i = 1; i < 15; i++) {
            m[i] = t[i] - 65535 - (m[i - 1] >> 16 & 1);
            m[i - 1] &= 65535;
          }
          m[15] = t[15] - 32767 - (m[14] >> 16 & 1);
          b = m[15] >> 16 & 1;
          m[14] &= 65535;
          sel25519(t, m, 1 - b);
        }
        for (i = 0; i < 16; i++) {
          o[2 * i] = t[i] & 255;
          o[2 * i + 1] = t[i] >> 8;
        }
      }
      function neq25519(a, b) {
        var c = new Uint8Array(32), d = new Uint8Array(32);
        pack25519(c, a);
        pack25519(d, b);
        return crypto_verify_32(c, 0, d, 0);
      }
      function par25519(a) {
        var d = new Uint8Array(32);
        pack25519(d, a);
        return d[0] & 1;
      }
      function unpack25519(o, n) {
        var i;
        for (i = 0; i < 16; i++) o[i] = n[2 * i] + (n[2 * i + 1] << 8);
        o[15] &= 32767;
      }
      function A(o, a, b) {
        for (var i = 0; i < 16; i++) o[i] = a[i] + b[i];
      }
      function Z(o, a, b) {
        for (var i = 0; i < 16; i++) o[i] = a[i] - b[i];
      }
      function M(o, a, b) {
        var v, c, t0 = 0, t1 = 0, t2 = 0, t3 = 0, t4 = 0, t5 = 0, t6 = 0, t7 = 0, t8 = 0, t9 = 0, t10 = 0, t11 = 0, t12 = 0, t13 = 0, t14 = 0, t15 = 0, t16 = 0, t17 = 0, t18 = 0, t19 = 0, t20 = 0, t21 = 0, t22 = 0, t23 = 0, t24 = 0, t25 = 0, t26 = 0, t27 = 0, t28 = 0, t29 = 0, t30 = 0, b0 = b[0], b1 = b[1], b2 = b[2], b3 = b[3], b4 = b[4], b5 = b[5], b6 = b[6], b7 = b[7], b8 = b[8], b9 = b[9], b10 = b[10], b11 = b[11], b12 = b[12], b13 = b[13], b14 = b[14], b15 = b[15];
        v = a[0];
        t0 += v * b0;
        t1 += v * b1;
        t2 += v * b2;
        t3 += v * b3;
        t4 += v * b4;
        t5 += v * b5;
        t6 += v * b6;
        t7 += v * b7;
        t8 += v * b8;
        t9 += v * b9;
        t10 += v * b10;
        t11 += v * b11;
        t12 += v * b12;
        t13 += v * b13;
        t14 += v * b14;
        t15 += v * b15;
        v = a[1];
        t1 += v * b0;
        t2 += v * b1;
        t3 += v * b2;
        t4 += v * b3;
        t5 += v * b4;
        t6 += v * b5;
        t7 += v * b6;
        t8 += v * b7;
        t9 += v * b8;
        t10 += v * b9;
        t11 += v * b10;
        t12 += v * b11;
        t13 += v * b12;
        t14 += v * b13;
        t15 += v * b14;
        t16 += v * b15;
        v = a[2];
        t2 += v * b0;
        t3 += v * b1;
        t4 += v * b2;
        t5 += v * b3;
        t6 += v * b4;
        t7 += v * b5;
        t8 += v * b6;
        t9 += v * b7;
        t10 += v * b8;
        t11 += v * b9;
        t12 += v * b10;
        t13 += v * b11;
        t14 += v * b12;
        t15 += v * b13;
        t16 += v * b14;
        t17 += v * b15;
        v = a[3];
        t3 += v * b0;
        t4 += v * b1;
        t5 += v * b2;
        t6 += v * b3;
        t7 += v * b4;
        t8 += v * b5;
        t9 += v * b6;
        t10 += v * b7;
        t11 += v * b8;
        t12 += v * b9;
        t13 += v * b10;
        t14 += v * b11;
        t15 += v * b12;
        t16 += v * b13;
        t17 += v * b14;
        t18 += v * b15;
        v = a[4];
        t4 += v * b0;
        t5 += v * b1;
        t6 += v * b2;
        t7 += v * b3;
        t8 += v * b4;
        t9 += v * b5;
        t10 += v * b6;
        t11 += v * b7;
        t12 += v * b8;
        t13 += v * b9;
        t14 += v * b10;
        t15 += v * b11;
        t16 += v * b12;
        t17 += v * b13;
        t18 += v * b14;
        t19 += v * b15;
        v = a[5];
        t5 += v * b0;
        t6 += v * b1;
        t7 += v * b2;
        t8 += v * b3;
        t9 += v * b4;
        t10 += v * b5;
        t11 += v * b6;
        t12 += v * b7;
        t13 += v * b8;
        t14 += v * b9;
        t15 += v * b10;
        t16 += v * b11;
        t17 += v * b12;
        t18 += v * b13;
        t19 += v * b14;
        t20 += v * b15;
        v = a[6];
        t6 += v * b0;
        t7 += v * b1;
        t8 += v * b2;
        t9 += v * b3;
        t10 += v * b4;
        t11 += v * b5;
        t12 += v * b6;
        t13 += v * b7;
        t14 += v * b8;
        t15 += v * b9;
        t16 += v * b10;
        t17 += v * b11;
        t18 += v * b12;
        t19 += v * b13;
        t20 += v * b14;
        t21 += v * b15;
        v = a[7];
        t7 += v * b0;
        t8 += v * b1;
        t9 += v * b2;
        t10 += v * b3;
        t11 += v * b4;
        t12 += v * b5;
        t13 += v * b6;
        t14 += v * b7;
        t15 += v * b8;
        t16 += v * b9;
        t17 += v * b10;
        t18 += v * b11;
        t19 += v * b12;
        t20 += v * b13;
        t21 += v * b14;
        t22 += v * b15;
        v = a[8];
        t8 += v * b0;
        t9 += v * b1;
        t10 += v * b2;
        t11 += v * b3;
        t12 += v * b4;
        t13 += v * b5;
        t14 += v * b6;
        t15 += v * b7;
        t16 += v * b8;
        t17 += v * b9;
        t18 += v * b10;
        t19 += v * b11;
        t20 += v * b12;
        t21 += v * b13;
        t22 += v * b14;
        t23 += v * b15;
        v = a[9];
        t9 += v * b0;
        t10 += v * b1;
        t11 += v * b2;
        t12 += v * b3;
        t13 += v * b4;
        t14 += v * b5;
        t15 += v * b6;
        t16 += v * b7;
        t17 += v * b8;
        t18 += v * b9;
        t19 += v * b10;
        t20 += v * b11;
        t21 += v * b12;
        t22 += v * b13;
        t23 += v * b14;
        t24 += v * b15;
        v = a[10];
        t10 += v * b0;
        t11 += v * b1;
        t12 += v * b2;
        t13 += v * b3;
        t14 += v * b4;
        t15 += v * b5;
        t16 += v * b6;
        t17 += v * b7;
        t18 += v * b8;
        t19 += v * b9;
        t20 += v * b10;
        t21 += v * b11;
        t22 += v * b12;
        t23 += v * b13;
        t24 += v * b14;
        t25 += v * b15;
        v = a[11];
        t11 += v * b0;
        t12 += v * b1;
        t13 += v * b2;
        t14 += v * b3;
        t15 += v * b4;
        t16 += v * b5;
        t17 += v * b6;
        t18 += v * b7;
        t19 += v * b8;
        t20 += v * b9;
        t21 += v * b10;
        t22 += v * b11;
        t23 += v * b12;
        t24 += v * b13;
        t25 += v * b14;
        t26 += v * b15;
        v = a[12];
        t12 += v * b0;
        t13 += v * b1;
        t14 += v * b2;
        t15 += v * b3;
        t16 += v * b4;
        t17 += v * b5;
        t18 += v * b6;
        t19 += v * b7;
        t20 += v * b8;
        t21 += v * b9;
        t22 += v * b10;
        t23 += v * b11;
        t24 += v * b12;
        t25 += v * b13;
        t26 += v * b14;
        t27 += v * b15;
        v = a[13];
        t13 += v * b0;
        t14 += v * b1;
        t15 += v * b2;
        t16 += v * b3;
        t17 += v * b4;
        t18 += v * b5;
        t19 += v * b6;
        t20 += v * b7;
        t21 += v * b8;
        t22 += v * b9;
        t23 += v * b10;
        t24 += v * b11;
        t25 += v * b12;
        t26 += v * b13;
        t27 += v * b14;
        t28 += v * b15;
        v = a[14];
        t14 += v * b0;
        t15 += v * b1;
        t16 += v * b2;
        t17 += v * b3;
        t18 += v * b4;
        t19 += v * b5;
        t20 += v * b6;
        t21 += v * b7;
        t22 += v * b8;
        t23 += v * b9;
        t24 += v * b10;
        t25 += v * b11;
        t26 += v * b12;
        t27 += v * b13;
        t28 += v * b14;
        t29 += v * b15;
        v = a[15];
        t15 += v * b0;
        t16 += v * b1;
        t17 += v * b2;
        t18 += v * b3;
        t19 += v * b4;
        t20 += v * b5;
        t21 += v * b6;
        t22 += v * b7;
        t23 += v * b8;
        t24 += v * b9;
        t25 += v * b10;
        t26 += v * b11;
        t27 += v * b12;
        t28 += v * b13;
        t29 += v * b14;
        t30 += v * b15;
        t0 += 38 * t16;
        t1 += 38 * t17;
        t2 += 38 * t18;
        t3 += 38 * t19;
        t4 += 38 * t20;
        t5 += 38 * t21;
        t6 += 38 * t22;
        t7 += 38 * t23;
        t8 += 38 * t24;
        t9 += 38 * t25;
        t10 += 38 * t26;
        t11 += 38 * t27;
        t12 += 38 * t28;
        t13 += 38 * t29;
        t14 += 38 * t30;
        c = 1;
        v = t0 + c + 65535;
        c = Math.floor(v / 65536);
        t0 = v - c * 65536;
        v = t1 + c + 65535;
        c = Math.floor(v / 65536);
        t1 = v - c * 65536;
        v = t2 + c + 65535;
        c = Math.floor(v / 65536);
        t2 = v - c * 65536;
        v = t3 + c + 65535;
        c = Math.floor(v / 65536);
        t3 = v - c * 65536;
        v = t4 + c + 65535;
        c = Math.floor(v / 65536);
        t4 = v - c * 65536;
        v = t5 + c + 65535;
        c = Math.floor(v / 65536);
        t5 = v - c * 65536;
        v = t6 + c + 65535;
        c = Math.floor(v / 65536);
        t6 = v - c * 65536;
        v = t7 + c + 65535;
        c = Math.floor(v / 65536);
        t7 = v - c * 65536;
        v = t8 + c + 65535;
        c = Math.floor(v / 65536);
        t8 = v - c * 65536;
        v = t9 + c + 65535;
        c = Math.floor(v / 65536);
        t9 = v - c * 65536;
        v = t10 + c + 65535;
        c = Math.floor(v / 65536);
        t10 = v - c * 65536;
        v = t11 + c + 65535;
        c = Math.floor(v / 65536);
        t11 = v - c * 65536;
        v = t12 + c + 65535;
        c = Math.floor(v / 65536);
        t12 = v - c * 65536;
        v = t13 + c + 65535;
        c = Math.floor(v / 65536);
        t13 = v - c * 65536;
        v = t14 + c + 65535;
        c = Math.floor(v / 65536);
        t14 = v - c * 65536;
        v = t15 + c + 65535;
        c = Math.floor(v / 65536);
        t15 = v - c * 65536;
        t0 += c - 1 + 37 * (c - 1);
        c = 1;
        v = t0 + c + 65535;
        c = Math.floor(v / 65536);
        t0 = v - c * 65536;
        v = t1 + c + 65535;
        c = Math.floor(v / 65536);
        t1 = v - c * 65536;
        v = t2 + c + 65535;
        c = Math.floor(v / 65536);
        t2 = v - c * 65536;
        v = t3 + c + 65535;
        c = Math.floor(v / 65536);
        t3 = v - c * 65536;
        v = t4 + c + 65535;
        c = Math.floor(v / 65536);
        t4 = v - c * 65536;
        v = t5 + c + 65535;
        c = Math.floor(v / 65536);
        t5 = v - c * 65536;
        v = t6 + c + 65535;
        c = Math.floor(v / 65536);
        t6 = v - c * 65536;
        v = t7 + c + 65535;
        c = Math.floor(v / 65536);
        t7 = v - c * 65536;
        v = t8 + c + 65535;
        c = Math.floor(v / 65536);
        t8 = v - c * 65536;
        v = t9 + c + 65535;
        c = Math.floor(v / 65536);
        t9 = v - c * 65536;
        v = t10 + c + 65535;
        c = Math.floor(v / 65536);
        t10 = v - c * 65536;
        v = t11 + c + 65535;
        c = Math.floor(v / 65536);
        t11 = v - c * 65536;
        v = t12 + c + 65535;
        c = Math.floor(v / 65536);
        t12 = v - c * 65536;
        v = t13 + c + 65535;
        c = Math.floor(v / 65536);
        t13 = v - c * 65536;
        v = t14 + c + 65535;
        c = Math.floor(v / 65536);
        t14 = v - c * 65536;
        v = t15 + c + 65535;
        c = Math.floor(v / 65536);
        t15 = v - c * 65536;
        t0 += c - 1 + 37 * (c - 1);
        o[0] = t0;
        o[1] = t1;
        o[2] = t2;
        o[3] = t3;
        o[4] = t4;
        o[5] = t5;
        o[6] = t6;
        o[7] = t7;
        o[8] = t8;
        o[9] = t9;
        o[10] = t10;
        o[11] = t11;
        o[12] = t12;
        o[13] = t13;
        o[14] = t14;
        o[15] = t15;
      }
      function S(o, a) {
        M(o, a, a);
      }
      function inv25519(o, i) {
        var c = gf();
        var a;
        for (a = 0; a < 16; a++) c[a] = i[a];
        for (a = 253; a >= 0; a--) {
          S(c, c);
          if (a !== 2 && a !== 4) M(c, c, i);
        }
        for (a = 0; a < 16; a++) o[a] = c[a];
      }
      function pow2523(o, i) {
        var c = gf();
        var a;
        for (a = 0; a < 16; a++) c[a] = i[a];
        for (a = 250; a >= 0; a--) {
          S(c, c);
          if (a !== 1) M(c, c, i);
        }
        for (a = 0; a < 16; a++) o[a] = c[a];
      }
      function crypto_scalarmult(q, n, p) {
        var z = new Uint8Array(32);
        var x = new Float64Array(80), r, i;
        var a = gf(), b = gf(), c = gf(), d = gf(), e = gf(), f = gf();
        for (i = 0; i < 31; i++) z[i] = n[i];
        z[31] = n[31] & 127 | 64;
        z[0] &= 248;
        unpack25519(x, p);
        for (i = 0; i < 16; i++) {
          b[i] = x[i];
          d[i] = a[i] = c[i] = 0;
        }
        a[0] = d[0] = 1;
        for (i = 254; i >= 0; --i) {
          r = z[i >>> 3] >>> (i & 7) & 1;
          sel25519(a, b, r);
          sel25519(c, d, r);
          A(e, a, c);
          Z(a, a, c);
          A(c, b, d);
          Z(b, b, d);
          S(d, e);
          S(f, a);
          M(a, c, a);
          M(c, b, e);
          A(e, a, c);
          Z(a, a, c);
          S(b, a);
          Z(c, d, f);
          M(a, c, _121665);
          A(a, a, d);
          M(c, c, a);
          M(a, d, f);
          M(d, b, x);
          S(b, e);
          sel25519(a, b, r);
          sel25519(c, d, r);
        }
        for (i = 0; i < 16; i++) {
          x[i + 16] = a[i];
          x[i + 32] = c[i];
          x[i + 48] = b[i];
          x[i + 64] = d[i];
        }
        var x32 = x.subarray(32);
        var x16 = x.subarray(16);
        inv25519(x32, x32);
        M(x16, x16, x32);
        pack25519(q, x16);
        return 0;
      }
      function crypto_scalarmult_base(q, n) {
        return crypto_scalarmult(q, n, _9);
      }
      function crypto_box_keypair(y, x) {
        randombytes(x, 32);
        return crypto_scalarmult_base(y, x);
      }
      function crypto_box_beforenm(k, y, x) {
        var s = new Uint8Array(32);
        crypto_scalarmult(s, x, y);
        return crypto_core_hsalsa20(k, _0, s, sigma);
      }
      var crypto_box_afternm = crypto_secretbox;
      var crypto_box_open_afternm = crypto_secretbox_open;
      function crypto_box(c, m, d, n, y, x) {
        var k = new Uint8Array(32);
        crypto_box_beforenm(k, y, x);
        return crypto_box_afternm(c, m, d, n, k);
      }
      function crypto_box_open(m, c, d, n, y, x) {
        var k = new Uint8Array(32);
        crypto_box_beforenm(k, y, x);
        return crypto_box_open_afternm(m, c, d, n, k);
      }
      var K = [
        1116352408,
        3609767458,
        1899447441,
        602891725,
        3049323471,
        3964484399,
        3921009573,
        2173295548,
        961987163,
        4081628472,
        1508970993,
        3053834265,
        2453635748,
        2937671579,
        2870763221,
        3664609560,
        3624381080,
        2734883394,
        310598401,
        1164996542,
        607225278,
        1323610764,
        1426881987,
        3590304994,
        1925078388,
        4068182383,
        2162078206,
        991336113,
        2614888103,
        633803317,
        3248222580,
        3479774868,
        3835390401,
        2666613458,
        4022224774,
        944711139,
        264347078,
        2341262773,
        604807628,
        2007800933,
        770255983,
        1495990901,
        1249150122,
        1856431235,
        1555081692,
        3175218132,
        1996064986,
        2198950837,
        2554220882,
        3999719339,
        2821834349,
        766784016,
        2952996808,
        2566594879,
        3210313671,
        3203337956,
        3336571891,
        1034457026,
        3584528711,
        2466948901,
        113926993,
        3758326383,
        338241895,
        168717936,
        666307205,
        1188179964,
        773529912,
        1546045734,
        1294757372,
        1522805485,
        1396182291,
        2643833823,
        1695183700,
        2343527390,
        1986661051,
        1014477480,
        2177026350,
        1206759142,
        2456956037,
        344077627,
        2730485921,
        1290863460,
        2820302411,
        3158454273,
        3259730800,
        3505952657,
        3345764771,
        106217008,
        3516065817,
        3606008344,
        3600352804,
        1432725776,
        4094571909,
        1467031594,
        275423344,
        851169720,
        430227734,
        3100823752,
        506948616,
        1363258195,
        659060556,
        3750685593,
        883997877,
        3785050280,
        958139571,
        3318307427,
        1322822218,
        3812723403,
        1537002063,
        2003034995,
        1747873779,
        3602036899,
        1955562222,
        1575990012,
        2024104815,
        1125592928,
        2227730452,
        2716904306,
        2361852424,
        442776044,
        2428436474,
        593698344,
        2756734187,
        3733110249,
        3204031479,
        2999351573,
        3329325298,
        3815920427,
        3391569614,
        3928383900,
        3515267271,
        566280711,
        3940187606,
        3454069534,
        4118630271,
        4000239992,
        116418474,
        1914138554,
        174292421,
        2731055270,
        289380356,
        3203993006,
        460393269,
        320620315,
        685471733,
        587496836,
        852142971,
        1086792851,
        1017036298,
        365543100,
        1126000580,
        2618297676,
        1288033470,
        3409855158,
        1501505948,
        4234509866,
        1607167915,
        987167468,
        1816402316,
        1246189591
      ];
      function crypto_hashblocks_hl(hh, hl, m, n) {
        var wh = new Int32Array(16), wl = new Int32Array(16), bh0, bh1, bh2, bh3, bh4, bh5, bh6, bh7, bl0, bl1, bl2, bl3, bl4, bl5, bl6, bl7, th, tl, i, j, h, l, a, b, c, d;
        var ah0 = hh[0], ah1 = hh[1], ah2 = hh[2], ah3 = hh[3], ah4 = hh[4], ah5 = hh[5], ah6 = hh[6], ah7 = hh[7], al0 = hl[0], al1 = hl[1], al2 = hl[2], al3 = hl[3], al4 = hl[4], al5 = hl[5], al6 = hl[6], al7 = hl[7];
        var pos = 0;
        while (n >= 128) {
          for (i = 0; i < 16; i++) {
            j = 8 * i + pos;
            wh[i] = m[j + 0] << 24 | m[j + 1] << 16 | m[j + 2] << 8 | m[j + 3];
            wl[i] = m[j + 4] << 24 | m[j + 5] << 16 | m[j + 6] << 8 | m[j + 7];
          }
          for (i = 0; i < 80; i++) {
            bh0 = ah0;
            bh1 = ah1;
            bh2 = ah2;
            bh3 = ah3;
            bh4 = ah4;
            bh5 = ah5;
            bh6 = ah6;
            bh7 = ah7;
            bl0 = al0;
            bl1 = al1;
            bl2 = al2;
            bl3 = al3;
            bl4 = al4;
            bl5 = al5;
            bl6 = al6;
            bl7 = al7;
            h = ah7;
            l = al7;
            a = l & 65535;
            b = l >>> 16;
            c = h & 65535;
            d = h >>> 16;
            h = (ah4 >>> 14 | al4 << 32 - 14) ^ (ah4 >>> 18 | al4 << 32 - 18) ^ (al4 >>> 41 - 32 | ah4 << 32 - (41 - 32));
            l = (al4 >>> 14 | ah4 << 32 - 14) ^ (al4 >>> 18 | ah4 << 32 - 18) ^ (ah4 >>> 41 - 32 | al4 << 32 - (41 - 32));
            a += l & 65535;
            b += l >>> 16;
            c += h & 65535;
            d += h >>> 16;
            h = ah4 & ah5 ^ ~ah4 & ah6;
            l = al4 & al5 ^ ~al4 & al6;
            a += l & 65535;
            b += l >>> 16;
            c += h & 65535;
            d += h >>> 16;
            h = K[i * 2];
            l = K[i * 2 + 1];
            a += l & 65535;
            b += l >>> 16;
            c += h & 65535;
            d += h >>> 16;
            h = wh[i % 16];
            l = wl[i % 16];
            a += l & 65535;
            b += l >>> 16;
            c += h & 65535;
            d += h >>> 16;
            b += a >>> 16;
            c += b >>> 16;
            d += c >>> 16;
            th = c & 65535 | d << 16;
            tl = a & 65535 | b << 16;
            h = th;
            l = tl;
            a = l & 65535;
            b = l >>> 16;
            c = h & 65535;
            d = h >>> 16;
            h = (ah0 >>> 28 | al0 << 32 - 28) ^ (al0 >>> 34 - 32 | ah0 << 32 - (34 - 32)) ^ (al0 >>> 39 - 32 | ah0 << 32 - (39 - 32));
            l = (al0 >>> 28 | ah0 << 32 - 28) ^ (ah0 >>> 34 - 32 | al0 << 32 - (34 - 32)) ^ (ah0 >>> 39 - 32 | al0 << 32 - (39 - 32));
            a += l & 65535;
            b += l >>> 16;
            c += h & 65535;
            d += h >>> 16;
            h = ah0 & ah1 ^ ah0 & ah2 ^ ah1 & ah2;
            l = al0 & al1 ^ al0 & al2 ^ al1 & al2;
            a += l & 65535;
            b += l >>> 16;
            c += h & 65535;
            d += h >>> 16;
            b += a >>> 16;
            c += b >>> 16;
            d += c >>> 16;
            bh7 = c & 65535 | d << 16;
            bl7 = a & 65535 | b << 16;
            h = bh3;
            l = bl3;
            a = l & 65535;
            b = l >>> 16;
            c = h & 65535;
            d = h >>> 16;
            h = th;
            l = tl;
            a += l & 65535;
            b += l >>> 16;
            c += h & 65535;
            d += h >>> 16;
            b += a >>> 16;
            c += b >>> 16;
            d += c >>> 16;
            bh3 = c & 65535 | d << 16;
            bl3 = a & 65535 | b << 16;
            ah1 = bh0;
            ah2 = bh1;
            ah3 = bh2;
            ah4 = bh3;
            ah5 = bh4;
            ah6 = bh5;
            ah7 = bh6;
            ah0 = bh7;
            al1 = bl0;
            al2 = bl1;
            al3 = bl2;
            al4 = bl3;
            al5 = bl4;
            al6 = bl5;
            al7 = bl6;
            al0 = bl7;
            if (i % 16 === 15) {
              for (j = 0; j < 16; j++) {
                h = wh[j];
                l = wl[j];
                a = l & 65535;
                b = l >>> 16;
                c = h & 65535;
                d = h >>> 16;
                h = wh[(j + 9) % 16];
                l = wl[(j + 9) % 16];
                a += l & 65535;
                b += l >>> 16;
                c += h & 65535;
                d += h >>> 16;
                th = wh[(j + 1) % 16];
                tl = wl[(j + 1) % 16];
                h = (th >>> 1 | tl << 32 - 1) ^ (th >>> 8 | tl << 32 - 8) ^ th >>> 7;
                l = (tl >>> 1 | th << 32 - 1) ^ (tl >>> 8 | th << 32 - 8) ^ (tl >>> 7 | th << 32 - 7);
                a += l & 65535;
                b += l >>> 16;
                c += h & 65535;
                d += h >>> 16;
                th = wh[(j + 14) % 16];
                tl = wl[(j + 14) % 16];
                h = (th >>> 19 | tl << 32 - 19) ^ (tl >>> 61 - 32 | th << 32 - (61 - 32)) ^ th >>> 6;
                l = (tl >>> 19 | th << 32 - 19) ^ (th >>> 61 - 32 | tl << 32 - (61 - 32)) ^ (tl >>> 6 | th << 32 - 6);
                a += l & 65535;
                b += l >>> 16;
                c += h & 65535;
                d += h >>> 16;
                b += a >>> 16;
                c += b >>> 16;
                d += c >>> 16;
                wh[j] = c & 65535 | d << 16;
                wl[j] = a & 65535 | b << 16;
              }
            }
          }
          h = ah0;
          l = al0;
          a = l & 65535;
          b = l >>> 16;
          c = h & 65535;
          d = h >>> 16;
          h = hh[0];
          l = hl[0];
          a += l & 65535;
          b += l >>> 16;
          c += h & 65535;
          d += h >>> 16;
          b += a >>> 16;
          c += b >>> 16;
          d += c >>> 16;
          hh[0] = ah0 = c & 65535 | d << 16;
          hl[0] = al0 = a & 65535 | b << 16;
          h = ah1;
          l = al1;
          a = l & 65535;
          b = l >>> 16;
          c = h & 65535;
          d = h >>> 16;
          h = hh[1];
          l = hl[1];
          a += l & 65535;
          b += l >>> 16;
          c += h & 65535;
          d += h >>> 16;
          b += a >>> 16;
          c += b >>> 16;
          d += c >>> 16;
          hh[1] = ah1 = c & 65535 | d << 16;
          hl[1] = al1 = a & 65535 | b << 16;
          h = ah2;
          l = al2;
          a = l & 65535;
          b = l >>> 16;
          c = h & 65535;
          d = h >>> 16;
          h = hh[2];
          l = hl[2];
          a += l & 65535;
          b += l >>> 16;
          c += h & 65535;
          d += h >>> 16;
          b += a >>> 16;
          c += b >>> 16;
          d += c >>> 16;
          hh[2] = ah2 = c & 65535 | d << 16;
          hl[2] = al2 = a & 65535 | b << 16;
          h = ah3;
          l = al3;
          a = l & 65535;
          b = l >>> 16;
          c = h & 65535;
          d = h >>> 16;
          h = hh[3];
          l = hl[3];
          a += l & 65535;
          b += l >>> 16;
          c += h & 65535;
          d += h >>> 16;
          b += a >>> 16;
          c += b >>> 16;
          d += c >>> 16;
          hh[3] = ah3 = c & 65535 | d << 16;
          hl[3] = al3 = a & 65535 | b << 16;
          h = ah4;
          l = al4;
          a = l & 65535;
          b = l >>> 16;
          c = h & 65535;
          d = h >>> 16;
          h = hh[4];
          l = hl[4];
          a += l & 65535;
          b += l >>> 16;
          c += h & 65535;
          d += h >>> 16;
          b += a >>> 16;
          c += b >>> 16;
          d += c >>> 16;
          hh[4] = ah4 = c & 65535 | d << 16;
          hl[4] = al4 = a & 65535 | b << 16;
          h = ah5;
          l = al5;
          a = l & 65535;
          b = l >>> 16;
          c = h & 65535;
          d = h >>> 16;
          h = hh[5];
          l = hl[5];
          a += l & 65535;
          b += l >>> 16;
          c += h & 65535;
          d += h >>> 16;
          b += a >>> 16;
          c += b >>> 16;
          d += c >>> 16;
          hh[5] = ah5 = c & 65535 | d << 16;
          hl[5] = al5 = a & 65535 | b << 16;
          h = ah6;
          l = al6;
          a = l & 65535;
          b = l >>> 16;
          c = h & 65535;
          d = h >>> 16;
          h = hh[6];
          l = hl[6];
          a += l & 65535;
          b += l >>> 16;
          c += h & 65535;
          d += h >>> 16;
          b += a >>> 16;
          c += b >>> 16;
          d += c >>> 16;
          hh[6] = ah6 = c & 65535 | d << 16;
          hl[6] = al6 = a & 65535 | b << 16;
          h = ah7;
          l = al7;
          a = l & 65535;
          b = l >>> 16;
          c = h & 65535;
          d = h >>> 16;
          h = hh[7];
          l = hl[7];
          a += l & 65535;
          b += l >>> 16;
          c += h & 65535;
          d += h >>> 16;
          b += a >>> 16;
          c += b >>> 16;
          d += c >>> 16;
          hh[7] = ah7 = c & 65535 | d << 16;
          hl[7] = al7 = a & 65535 | b << 16;
          pos += 128;
          n -= 128;
        }
        return n;
      }
      function crypto_hash(out, m, n) {
        var hh = new Int32Array(8), hl = new Int32Array(8), x = new Uint8Array(256), i, b = n;
        hh[0] = 1779033703;
        hh[1] = 3144134277;
        hh[2] = 1013904242;
        hh[3] = 2773480762;
        hh[4] = 1359893119;
        hh[5] = 2600822924;
        hh[6] = 528734635;
        hh[7] = 1541459225;
        hl[0] = 4089235720;
        hl[1] = 2227873595;
        hl[2] = 4271175723;
        hl[3] = 1595750129;
        hl[4] = 2917565137;
        hl[5] = 725511199;
        hl[6] = 4215389547;
        hl[7] = 327033209;
        crypto_hashblocks_hl(hh, hl, m, n);
        n %= 128;
        for (i = 0; i < n; i++) x[i] = m[b - n + i];
        x[n] = 128;
        n = 256 - 128 * (n < 112 ? 1 : 0);
        x[n - 9] = 0;
        ts64(x, n - 8, b / 536870912 | 0, b << 3);
        crypto_hashblocks_hl(hh, hl, x, n);
        for (i = 0; i < 8; i++) ts64(out, 8 * i, hh[i], hl[i]);
        return 0;
      }
      function add(p, q) {
        var a = gf(), b = gf(), c = gf(), d = gf(), e = gf(), f = gf(), g = gf(), h = gf(), t = gf();
        Z(a, p[1], p[0]);
        Z(t, q[1], q[0]);
        M(a, a, t);
        A(b, p[0], p[1]);
        A(t, q[0], q[1]);
        M(b, b, t);
        M(c, p[3], q[3]);
        M(c, c, D2);
        M(d, p[2], q[2]);
        A(d, d, d);
        Z(e, b, a);
        Z(f, d, c);
        A(g, d, c);
        A(h, b, a);
        M(p[0], e, f);
        M(p[1], h, g);
        M(p[2], g, f);
        M(p[3], e, h);
      }
      function cswap(p, q, b) {
        var i;
        for (i = 0; i < 4; i++) {
          sel25519(p[i], q[i], b);
        }
      }
      function pack(r, p) {
        var tx = gf(), ty = gf(), zi = gf();
        inv25519(zi, p[2]);
        M(tx, p[0], zi);
        M(ty, p[1], zi);
        pack25519(r, ty);
        r[31] ^= par25519(tx) << 7;
      }
      function scalarmult(p, q, s) {
        var b, i;
        set25519(p[0], gf0);
        set25519(p[1], gf1);
        set25519(p[2], gf1);
        set25519(p[3], gf0);
        for (i = 255; i >= 0; --i) {
          b = s[i / 8 | 0] >> (i & 7) & 1;
          cswap(p, q, b);
          add(q, p);
          add(p, p);
          cswap(p, q, b);
        }
      }
      function scalarbase(p, s) {
        var q = [gf(), gf(), gf(), gf()];
        set25519(q[0], X);
        set25519(q[1], Y);
        set25519(q[2], gf1);
        M(q[3], X, Y);
        scalarmult(p, q, s);
      }
      function crypto_sign_keypair(pk, sk, seeded) {
        var d = new Uint8Array(64);
        var p = [gf(), gf(), gf(), gf()];
        var i;
        if (!seeded) randombytes(sk, 32);
        crypto_hash(d, sk, 32);
        d[0] &= 248;
        d[31] &= 127;
        d[31] |= 64;
        scalarbase(p, d);
        pack(pk, p);
        for (i = 0; i < 32; i++) sk[i + 32] = pk[i];
        return 0;
      }
      var L = new Float64Array([237, 211, 245, 92, 26, 99, 18, 88, 214, 156, 247, 162, 222, 249, 222, 20, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 16]);
      function modL(r, x) {
        var carry, i, j, k;
        for (i = 63; i >= 32; --i) {
          carry = 0;
          for (j = i - 32, k = i - 12; j < k; ++j) {
            x[j] += carry - 16 * x[i] * L[j - (i - 32)];
            carry = Math.floor((x[j] + 128) / 256);
            x[j] -= carry * 256;
          }
          x[j] += carry;
          x[i] = 0;
        }
        carry = 0;
        for (j = 0; j < 32; j++) {
          x[j] += carry - (x[31] >> 4) * L[j];
          carry = x[j] >> 8;
          x[j] &= 255;
        }
        for (j = 0; j < 32; j++) x[j] -= carry * L[j];
        for (i = 0; i < 32; i++) {
          x[i + 1] += x[i] >> 8;
          r[i] = x[i] & 255;
        }
      }
      function reduce(r) {
        var x = new Float64Array(64), i;
        for (i = 0; i < 64; i++) x[i] = r[i];
        for (i = 0; i < 64; i++) r[i] = 0;
        modL(r, x);
      }
      function crypto_sign(sm, m, n, sk) {
        var d = new Uint8Array(64), h = new Uint8Array(64), r = new Uint8Array(64);
        var i, j, x = new Float64Array(64);
        var p = [gf(), gf(), gf(), gf()];
        crypto_hash(d, sk, 32);
        d[0] &= 248;
        d[31] &= 127;
        d[31] |= 64;
        var smlen = n + 64;
        for (i = 0; i < n; i++) sm[64 + i] = m[i];
        for (i = 0; i < 32; i++) sm[32 + i] = d[32 + i];
        crypto_hash(r, sm.subarray(32), n + 32);
        reduce(r);
        scalarbase(p, r);
        pack(sm, p);
        for (i = 32; i < 64; i++) sm[i] = sk[i];
        crypto_hash(h, sm, n + 64);
        reduce(h);
        for (i = 0; i < 64; i++) x[i] = 0;
        for (i = 0; i < 32; i++) x[i] = r[i];
        for (i = 0; i < 32; i++) {
          for (j = 0; j < 32; j++) {
            x[i + j] += h[i] * d[j];
          }
        }
        modL(sm.subarray(32), x);
        return smlen;
      }
      function unpackneg(r, p) {
        var t = gf(), chk = gf(), num = gf(), den = gf(), den2 = gf(), den4 = gf(), den6 = gf();
        set25519(r[2], gf1);
        unpack25519(r[1], p);
        S(num, r[1]);
        M(den, num, D);
        Z(num, num, r[2]);
        A(den, r[2], den);
        S(den2, den);
        S(den4, den2);
        M(den6, den4, den2);
        M(t, den6, num);
        M(t, t, den);
        pow2523(t, t);
        M(t, t, num);
        M(t, t, den);
        M(t, t, den);
        M(r[0], t, den);
        S(chk, r[0]);
        M(chk, chk, den);
        if (neq25519(chk, num)) M(r[0], r[0], I);
        S(chk, r[0]);
        M(chk, chk, den);
        if (neq25519(chk, num)) return -1;
        if (par25519(r[0]) === p[31] >> 7) Z(r[0], gf0, r[0]);
        M(r[3], r[0], r[1]);
        return 0;
      }
      function crypto_sign_open(m, sm, n, pk) {
        var i;
        var t = new Uint8Array(32), h = new Uint8Array(64);
        var p = [gf(), gf(), gf(), gf()], q = [gf(), gf(), gf(), gf()];
        if (n < 64) return -1;
        if (unpackneg(q, pk)) return -1;
        for (i = 0; i < n; i++) m[i] = sm[i];
        for (i = 0; i < 32; i++) m[i + 32] = pk[i];
        crypto_hash(h, m, n);
        reduce(h);
        scalarmult(p, q, h);
        scalarbase(q, sm.subarray(32));
        add(p, q);
        pack(t, p);
        n -= 64;
        if (crypto_verify_32(sm, 0, t, 0)) {
          for (i = 0; i < n; i++) m[i] = 0;
          return -1;
        }
        for (i = 0; i < n; i++) m[i] = sm[i + 64];
        return n;
      }
      var crypto_secretbox_KEYBYTES = 32, crypto_secretbox_NONCEBYTES = 24, crypto_secretbox_ZEROBYTES = 32, crypto_secretbox_BOXZEROBYTES = 16, crypto_scalarmult_BYTES = 32, crypto_scalarmult_SCALARBYTES = 32, crypto_box_PUBLICKEYBYTES = 32, crypto_box_SECRETKEYBYTES = 32, crypto_box_BEFORENMBYTES = 32, crypto_box_NONCEBYTES = crypto_secretbox_NONCEBYTES, crypto_box_ZEROBYTES = crypto_secretbox_ZEROBYTES, crypto_box_BOXZEROBYTES = crypto_secretbox_BOXZEROBYTES, crypto_sign_BYTES = 64, crypto_sign_PUBLICKEYBYTES = 32, crypto_sign_SECRETKEYBYTES = 64, crypto_sign_SEEDBYTES = 32, crypto_hash_BYTES = 64;
      nacl.lowlevel = {
        crypto_core_hsalsa20,
        crypto_stream_xor,
        crypto_stream,
        crypto_stream_salsa20_xor,
        crypto_stream_salsa20,
        crypto_onetimeauth,
        crypto_onetimeauth_verify,
        crypto_verify_16,
        crypto_verify_32,
        crypto_secretbox,
        crypto_secretbox_open,
        crypto_scalarmult,
        crypto_scalarmult_base,
        crypto_box_beforenm,
        crypto_box_afternm,
        crypto_box,
        crypto_box_open,
        crypto_box_keypair,
        crypto_hash,
        crypto_sign,
        crypto_sign_keypair,
        crypto_sign_open,
        crypto_secretbox_KEYBYTES,
        crypto_secretbox_NONCEBYTES,
        crypto_secretbox_ZEROBYTES,
        crypto_secretbox_BOXZEROBYTES,
        crypto_scalarmult_BYTES,
        crypto_scalarmult_SCALARBYTES,
        crypto_box_PUBLICKEYBYTES,
        crypto_box_SECRETKEYBYTES,
        crypto_box_BEFORENMBYTES,
        crypto_box_NONCEBYTES,
        crypto_box_ZEROBYTES,
        crypto_box_BOXZEROBYTES,
        crypto_sign_BYTES,
        crypto_sign_PUBLICKEYBYTES,
        crypto_sign_SECRETKEYBYTES,
        crypto_sign_SEEDBYTES,
        crypto_hash_BYTES,
        gf,
        D,
        L,
        pack25519,
        unpack25519,
        M,
        A,
        S,
        Z,
        pow2523,
        add,
        set25519,
        modL,
        scalarmult,
        scalarbase
      };
      function checkLengths(k, n) {
        if (k.length !== crypto_secretbox_KEYBYTES) throw new Error("bad key size");
        if (n.length !== crypto_secretbox_NONCEBYTES) throw new Error("bad nonce size");
      }
      function checkBoxLengths(pk, sk) {
        if (pk.length !== crypto_box_PUBLICKEYBYTES) throw new Error("bad public key size");
        if (sk.length !== crypto_box_SECRETKEYBYTES) throw new Error("bad secret key size");
      }
      function checkArrayTypes() {
        for (var i = 0; i < arguments.length; i++) {
          if (!(arguments[i] instanceof Uint8Array))
            throw new TypeError("unexpected type, use Uint8Array");
        }
      }
      function cleanup(arr) {
        for (var i = 0; i < arr.length; i++) arr[i] = 0;
      }
      nacl.randomBytes = function(n) {
        var b = new Uint8Array(n);
        randombytes(b, n);
        return b;
      };
      nacl.secretbox = function(msg, nonce, key) {
        checkArrayTypes(msg, nonce, key);
        checkLengths(key, nonce);
        var m = new Uint8Array(crypto_secretbox_ZEROBYTES + msg.length);
        var c = new Uint8Array(m.length);
        for (var i = 0; i < msg.length; i++) m[i + crypto_secretbox_ZEROBYTES] = msg[i];
        crypto_secretbox(c, m, m.length, nonce, key);
        return c.subarray(crypto_secretbox_BOXZEROBYTES);
      };
      nacl.secretbox.open = function(box, nonce, key) {
        checkArrayTypes(box, nonce, key);
        checkLengths(key, nonce);
        var c = new Uint8Array(crypto_secretbox_BOXZEROBYTES + box.length);
        var m = new Uint8Array(c.length);
        for (var i = 0; i < box.length; i++) c[i + crypto_secretbox_BOXZEROBYTES] = box[i];
        if (c.length < 32) return null;
        if (crypto_secretbox_open(m, c, c.length, nonce, key) !== 0) return null;
        return m.subarray(crypto_secretbox_ZEROBYTES);
      };
      nacl.secretbox.keyLength = crypto_secretbox_KEYBYTES;
      nacl.secretbox.nonceLength = crypto_secretbox_NONCEBYTES;
      nacl.secretbox.overheadLength = crypto_secretbox_BOXZEROBYTES;
      nacl.scalarMult = function(n, p) {
        checkArrayTypes(n, p);
        if (n.length !== crypto_scalarmult_SCALARBYTES) throw new Error("bad n size");
        if (p.length !== crypto_scalarmult_BYTES) throw new Error("bad p size");
        var q = new Uint8Array(crypto_scalarmult_BYTES);
        crypto_scalarmult(q, n, p);
        return q;
      };
      nacl.scalarMult.base = function(n) {
        checkArrayTypes(n);
        if (n.length !== crypto_scalarmult_SCALARBYTES) throw new Error("bad n size");
        var q = new Uint8Array(crypto_scalarmult_BYTES);
        crypto_scalarmult_base(q, n);
        return q;
      };
      nacl.scalarMult.scalarLength = crypto_scalarmult_SCALARBYTES;
      nacl.scalarMult.groupElementLength = crypto_scalarmult_BYTES;
      nacl.box = function(msg, nonce, publicKey, secretKey) {
        var k = nacl.box.before(publicKey, secretKey);
        return nacl.secretbox(msg, nonce, k);
      };
      nacl.box.before = function(publicKey, secretKey) {
        checkArrayTypes(publicKey, secretKey);
        checkBoxLengths(publicKey, secretKey);
        var k = new Uint8Array(crypto_box_BEFORENMBYTES);
        crypto_box_beforenm(k, publicKey, secretKey);
        return k;
      };
      nacl.box.after = nacl.secretbox;
      nacl.box.open = function(msg, nonce, publicKey, secretKey) {
        var k = nacl.box.before(publicKey, secretKey);
        return nacl.secretbox.open(msg, nonce, k);
      };
      nacl.box.open.after = nacl.secretbox.open;
      nacl.box.keyPair = function() {
        var pk = new Uint8Array(crypto_box_PUBLICKEYBYTES);
        var sk = new Uint8Array(crypto_box_SECRETKEYBYTES);
        crypto_box_keypair(pk, sk);
        return { publicKey: pk, secretKey: sk };
      };
      nacl.box.keyPair.fromSecretKey = function(secretKey) {
        checkArrayTypes(secretKey);
        if (secretKey.length !== crypto_box_SECRETKEYBYTES)
          throw new Error("bad secret key size");
        var pk = new Uint8Array(crypto_box_PUBLICKEYBYTES);
        crypto_scalarmult_base(pk, secretKey);
        return { publicKey: pk, secretKey: new Uint8Array(secretKey) };
      };
      nacl.box.publicKeyLength = crypto_box_PUBLICKEYBYTES;
      nacl.box.secretKeyLength = crypto_box_SECRETKEYBYTES;
      nacl.box.sharedKeyLength = crypto_box_BEFORENMBYTES;
      nacl.box.nonceLength = crypto_box_NONCEBYTES;
      nacl.box.overheadLength = nacl.secretbox.overheadLength;
      nacl.sign = function(msg, secretKey) {
        checkArrayTypes(msg, secretKey);
        if (secretKey.length !== crypto_sign_SECRETKEYBYTES)
          throw new Error("bad secret key size");
        var signedMsg = new Uint8Array(crypto_sign_BYTES + msg.length);
        crypto_sign(signedMsg, msg, msg.length, secretKey);
        return signedMsg;
      };
      nacl.sign.open = function(signedMsg, publicKey) {
        checkArrayTypes(signedMsg, publicKey);
        if (publicKey.length !== crypto_sign_PUBLICKEYBYTES)
          throw new Error("bad public key size");
        var tmp = new Uint8Array(signedMsg.length);
        var mlen = crypto_sign_open(tmp, signedMsg, signedMsg.length, publicKey);
        if (mlen < 0) return null;
        var m = new Uint8Array(mlen);
        for (var i = 0; i < m.length; i++) m[i] = tmp[i];
        return m;
      };
      nacl.sign.detached = function(msg, secretKey) {
        var signedMsg = nacl.sign(msg, secretKey);
        var sig = new Uint8Array(crypto_sign_BYTES);
        for (var i = 0; i < sig.length; i++) sig[i] = signedMsg[i];
        return sig;
      };
      nacl.sign.detached.verify = function(msg, sig, publicKey) {
        checkArrayTypes(msg, sig, publicKey);
        if (sig.length !== crypto_sign_BYTES)
          throw new Error("bad signature size");
        if (publicKey.length !== crypto_sign_PUBLICKEYBYTES)
          throw new Error("bad public key size");
        var sm = new Uint8Array(crypto_sign_BYTES + msg.length);
        var m = new Uint8Array(crypto_sign_BYTES + msg.length);
        var i;
        for (i = 0; i < crypto_sign_BYTES; i++) sm[i] = sig[i];
        for (i = 0; i < msg.length; i++) sm[i + crypto_sign_BYTES] = msg[i];
        return crypto_sign_open(m, sm, sm.length, publicKey) >= 0;
      };
      nacl.sign.keyPair = function() {
        var pk = new Uint8Array(crypto_sign_PUBLICKEYBYTES);
        var sk = new Uint8Array(crypto_sign_SECRETKEYBYTES);
        crypto_sign_keypair(pk, sk);
        return { publicKey: pk, secretKey: sk };
      };
      nacl.sign.keyPair.fromSecretKey = function(secretKey) {
        checkArrayTypes(secretKey);
        if (secretKey.length !== crypto_sign_SECRETKEYBYTES)
          throw new Error("bad secret key size");
        var pk = new Uint8Array(crypto_sign_PUBLICKEYBYTES);
        for (var i = 0; i < pk.length; i++) pk[i] = secretKey[32 + i];
        return { publicKey: pk, secretKey: new Uint8Array(secretKey) };
      };
      nacl.sign.keyPair.fromSeed = function(seed) {
        checkArrayTypes(seed);
        if (seed.length !== crypto_sign_SEEDBYTES)
          throw new Error("bad seed size");
        var pk = new Uint8Array(crypto_sign_PUBLICKEYBYTES);
        var sk = new Uint8Array(crypto_sign_SECRETKEYBYTES);
        for (var i = 0; i < 32; i++) sk[i] = seed[i];
        crypto_sign_keypair(pk, sk, true);
        return { publicKey: pk, secretKey: sk };
      };
      nacl.sign.publicKeyLength = crypto_sign_PUBLICKEYBYTES;
      nacl.sign.secretKeyLength = crypto_sign_SECRETKEYBYTES;
      nacl.sign.seedLength = crypto_sign_SEEDBYTES;
      nacl.sign.signatureLength = crypto_sign_BYTES;
      nacl.hash = function(msg) {
        checkArrayTypes(msg);
        var h = new Uint8Array(crypto_hash_BYTES);
        crypto_hash(h, msg, msg.length);
        return h;
      };
      nacl.hash.hashLength = crypto_hash_BYTES;
      nacl.verify = function(x, y) {
        checkArrayTypes(x, y);
        if (x.length === 0 || y.length === 0) return false;
        if (x.length !== y.length) return false;
        return vn(x, 0, y, 0, x.length) === 0 ? true : false;
      };
      nacl.setPRNG = function(fn) {
        randombytes = fn;
      };
      (function() {
        var crypto = typeof self !== "undefined" ? self.crypto || self.msCrypto : null;
        if (crypto && crypto.getRandomValues) {
          var QUOTA = 65536;
          nacl.setPRNG(function(x, n) {
            var i, v = new Uint8Array(n);
            for (i = 0; i < n; i += QUOTA) {
              crypto.getRandomValues(v.subarray(i, i + Math.min(n - i, QUOTA)));
            }
            for (i = 0; i < n; i++) x[i] = v[i];
            cleanup(v);
          });
        } else if (typeof require !== "undefined") {
          crypto = require("crypto");
          if (crypto && crypto.randomBytes) {
            nacl.setPRNG(function(x, n) {
              var i, v = crypto.randomBytes(n);
              for (i = 0; i < n; i++) x[i] = v[i];
              cleanup(v);
            });
          }
        }
      })();
    })(typeof module2 !== "undefined" && module2.exports ? module2.exports : self.nacl = self.nacl || {});
  }
});

// node_modules/hap-nodejs/dist/internal-types.js
var require_internal_types = __commonJS({
  "node_modules/hap-nodejs/dist/internal-types.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: true });
    exports2.HAPMimeTypes = exports2.PairingStates = exports2.PairMethods = exports2.TLVValues = void 0;
    exports2.consideredTrue = consideredTrue;
    function consideredTrue(input) {
      if (!input) {
        return false;
      }
      return input === "true" || input === "1";
    }
    var TLVValues;
    (function(TLVValues2) {
      TLVValues2[TLVValues2["REQUEST_TYPE"] = 0] = "REQUEST_TYPE";
      TLVValues2[TLVValues2["METHOD"] = 0] = "METHOD";
      TLVValues2[TLVValues2["USERNAME"] = 1] = "USERNAME";
      TLVValues2[TLVValues2["IDENTIFIER"] = 1] = "IDENTIFIER";
      TLVValues2[TLVValues2["SALT"] = 2] = "SALT";
      TLVValues2[TLVValues2["PUBLIC_KEY"] = 3] = "PUBLIC_KEY";
      TLVValues2[TLVValues2["PASSWORD_PROOF"] = 4] = "PASSWORD_PROOF";
      TLVValues2[TLVValues2["ENCRYPTED_DATA"] = 5] = "ENCRYPTED_DATA";
      TLVValues2[TLVValues2["SEQUENCE_NUM"] = 6] = "SEQUENCE_NUM";
      TLVValues2[TLVValues2["STATE"] = 6] = "STATE";
      TLVValues2[TLVValues2["ERROR_CODE"] = 7] = "ERROR_CODE";
      TLVValues2[TLVValues2["RETRY_DELAY"] = 8] = "RETRY_DELAY";
      TLVValues2[TLVValues2["CERTIFICATE"] = 9] = "CERTIFICATE";
      TLVValues2[TLVValues2["PROOF"] = 10] = "PROOF";
      TLVValues2[TLVValues2["SIGNATURE"] = 10] = "SIGNATURE";
      TLVValues2[TLVValues2["PERMISSIONS"] = 11] = "PERMISSIONS";
      TLVValues2[TLVValues2["FRAGMENT_DATA"] = 12] = "FRAGMENT_DATA";
      TLVValues2[TLVValues2["FRAGMENT_LAST"] = 13] = "FRAGMENT_LAST";
      TLVValues2[TLVValues2["SEPARATOR"] = 255] = "SEPARATOR";
    })(TLVValues || (exports2.TLVValues = TLVValues = {}));
    var PairMethods;
    (function(PairMethods2) {
      PairMethods2[PairMethods2["PAIR_SETUP"] = 0] = "PAIR_SETUP";
      PairMethods2[PairMethods2["PAIR_SETUP_WITH_AUTH"] = 1] = "PAIR_SETUP_WITH_AUTH";
      PairMethods2[PairMethods2["PAIR_VERIFY"] = 2] = "PAIR_VERIFY";
      PairMethods2[PairMethods2["ADD_PAIRING"] = 3] = "ADD_PAIRING";
      PairMethods2[PairMethods2["REMOVE_PAIRING"] = 4] = "REMOVE_PAIRING";
      PairMethods2[PairMethods2["LIST_PAIRINGS"] = 5] = "LIST_PAIRINGS";
    })(PairMethods || (exports2.PairMethods = PairMethods = {}));
    var PairingStates;
    (function(PairingStates2) {
      PairingStates2[PairingStates2["M1"] = 1] = "M1";
      PairingStates2[PairingStates2["M2"] = 2] = "M2";
      PairingStates2[PairingStates2["M3"] = 3] = "M3";
      PairingStates2[PairingStates2["M4"] = 4] = "M4";
      PairingStates2[PairingStates2["M5"] = 5] = "M5";
      PairingStates2[PairingStates2["M6"] = 6] = "M6";
    })(PairingStates || (exports2.PairingStates = PairingStates = {}));
    var HAPMimeTypes;
    (function(HAPMimeTypes2) {
      HAPMimeTypes2["PAIRING_TLV8"] = "application/pairing+tlv8";
      HAPMimeTypes2["HAP_JSON"] = "application/hap+json";
      HAPMimeTypes2["IMAGE_JPEG"] = "image/jpeg";
    })(HAPMimeTypes || (exports2.HAPMimeTypes = HAPMimeTypes = {}));
  }
});

// node_modules/@homebridge/ciao/lib/util/v4mapped.js
var require_v4mapped = __commonJS({
  "node_modules/@homebridge/ciao/lib/util/v4mapped.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: true });
    exports2.isIPv4Mapped = isIPv4Mapped;
    exports2.getIPFromV4Mapped = getIPFromV4Mapped;
    function isIPv4Mapped(address) {
      var _a;
      if (!/^::ffff:(\d{1,3}\.){3}\d{1,3}$/i.test(address)) {
        return false;
      }
      const parts = (_a = address.split(/::ffff:/i)[1]) === null || _a === void 0 ? void 0 : _a.split(".").map(Number);
      return (parts === null || parts === void 0 ? void 0 : parts.length) === 4 && parts.every((part) => part >= 0 && part <= 255);
    }
    function getIPFromV4Mapped(address) {
      var _a;
      return (_a = address.split(/^::ffff:/i)[1]) !== null && _a !== void 0 ? _a : null;
    }
  }
});

// node_modules/@homebridge/ciao/lib/util/domain-formatter.js
var require_domain_formatter = __commonJS({
  "node_modules/@homebridge/ciao/lib/util/domain-formatter.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: true });
    exports2.parseFQDN = parseFQDN;
    exports2.stringify = stringify;
    exports2.formatHostname = formatHostname;
    exports2.removeTLD = removeTLD;
    exports2.formatMappedIPv4Address = formatMappedIPv4Address;
    exports2.enlargeIPv6 = enlargeIPv6;
    exports2.shortenIPv6 = shortenIPv6;
    exports2.formatReverseAddressPTRName = formatReverseAddressPTRName;
    exports2.ipAddressFromReversAddressName = ipAddressFromReversAddressName;
    exports2.getNetAddress = getNetAddress;
    var tslib_1 = (init_tslib_es6(), __toCommonJS(tslib_es6_exports));
    var assert_1 = tslib_1.__importDefault(require("assert"));
    var net_1 = tslib_1.__importDefault(require("net"));
    var v4mapped_1 = require_v4mapped();
    function isProtocol(part) {
      return part === "_tcp" || part === "_udp";
    }
    function isSub(part) {
      return part === "_sub";
    }
    function removePrefixedUnderscore(part) {
      return part.startsWith("_") ? part.slice(1) : part;
    }
    function isSubTypePTRParts(parts) {
      return "subtype" in parts;
    }
    function parseFQDN(fqdn) {
      const parts = fqdn.split(".");
      (0, assert_1.default)(parts.length >= 3, "Received illegal fqdn: " + fqdn);
      let i = parts.length - 1;
      let domain = "";
      while (!isProtocol(parts[i])) {
        domain = removePrefixedUnderscore(parts[i]) + (domain ? "." + domain : "");
        i--;
      }
      (0, assert_1.default)(i >= 1, "Failed to parse illegal fqdn: " + fqdn);
      const protocol = removePrefixedUnderscore(parts[i--]);
      const type = removePrefixedUnderscore(parts[i--]);
      if (i < 0) {
        return {
          domain,
          protocol,
          type
        };
      } else if (isSub(parts[i])) {
        i--;
        (0, assert_1.default)(i === 0, "Received illegal formatted sub type fqdn: " + fqdn);
        const subtype = removePrefixedUnderscore(parts[i]);
        return {
          domain,
          protocol,
          type,
          subtype
        };
      } else {
        const name = removePrefixedUnderscore(parts.slice(0, i + 1).join("."));
        return {
          domain,
          protocol,
          type,
          name
        };
      }
    }
    function stringify(parts) {
      (0, assert_1.default)(parts.type, "type cannot be undefined");
      (0, assert_1.default)(parts.type.length <= 15, "type must not be longer than 15 characters");
      let prefix;
      if (isSubTypePTRParts(parts)) {
        prefix = `_${parts.subtype}._sub.`;
      } else {
        prefix = parts.name ? `${parts.name}.` : "";
      }
      return `${prefix}_${parts.type}._${parts.protocol || "tcp"}.${parts.domain || "local"}.`;
    }
    function formatHostname(hostname, domain = "local") {
      (0, assert_1.default)(!hostname.endsWith("."), "hostname must not end with the root label!");
      const tld = "." + domain;
      return (!hostname.endsWith(tld) ? hostname + tld : hostname) + ".";
    }
    function removeTLD(hostname) {
      if (hostname.endsWith(".")) {
        hostname = hostname.substring(0, hostname.length - 1);
      }
      const lastDot = hostname.lastIndexOf(".");
      return hostname.slice(0, lastDot);
    }
    function formatMappedIPv4Address(address) {
      (0, assert_1.default)(net_1.default.isIPv4(address), "Illegal argument. Must be an IPv4 address!");
      const hexParts = address.split(".").map((part) => parseInt(part).toString(16).padStart(2, "0"));
      const ipv6Part = `::ffff:${hexParts.join("")}`;
      return ipv6Part.replace(/(.{4})(.{4})$/, "$1:$2");
    }
    function enlargeIPv6(address) {
      (0, assert_1.default)(net_1.default.isIPv6(address), "Illegal argument. Must be ipv6 address!");
      const parts = address.split("::");
      const head = parts[0] ? parts[0].split(":") : [];
      const tail = parts[1] ? parts[1].split(":") : [];
      const fill = new Array(8 - head.length - tail.length).fill("0000");
      return [...head, ...fill, ...tail].map((hextet) => hextet.padStart(4, "0")).join(":");
    }
    function shortenIPv6(address) {
      if (typeof address === "string") {
        address = address.split(":");
      }
      for (let i = 0; i < address.length; i++) {
        const part = address[i];
        let j = 0;
        for (; j < Math.min(3, part.length - 1); j++) {
          if (part.charAt(j) !== "0") {
            break;
          }
        }
        address[i] = part.slice(j);
      }
      let longestBlockOfZerosIndex = -1;
      let longestBlockOfZerosLength = 0;
      for (let i = 0; i < address.length; i++) {
        if (address[i] !== "0") {
          continue;
        }
        let zerosCount = 1;
        let j = i + 1;
        for (; j < address.length; j++) {
          if (address[j] === "0") {
            zerosCount++;
          } else {
            break;
          }
        }
        if (zerosCount > longestBlockOfZerosLength) {
          longestBlockOfZerosIndex = i;
          longestBlockOfZerosLength = zerosCount;
        }
        i = j;
      }
      if (longestBlockOfZerosIndex !== -1) {
        const startOrEnd = longestBlockOfZerosIndex === 0 || longestBlockOfZerosIndex + longestBlockOfZerosLength === 8;
        address[longestBlockOfZerosIndex] = startOrEnd ? ":" : "";
        if (longestBlockOfZerosLength > 1) {
          address.splice(longestBlockOfZerosIndex + 1, longestBlockOfZerosLength - 1);
        }
      }
      const result = address.join(":");
      if (result === ":") {
        return "::";
      }
      return result;
    }
    function formatReverseAddressPTRName(address) {
      if (net_1.default.isIPv4(address)) {
        const split = address.split(".").reverse();
        return split.join(".") + ".in-addr.arpa";
      }
      if (!net_1.default.isIPv6(address)) {
        throw new Error("Supplied illegal ip address format: " + address);
      }
      if ((0, v4mapped_1.isIPv4Mapped)(address)) {
        return (0, v4mapped_1.getIPFromV4Mapped)(address).split(".").reverse().join(".") + ".in-addr.arpa";
      }
      address = enlargeIPv6(address).toUpperCase();
      const nibbleSplit = address.replace(/:/g, "").split("").reverse();
      (0, assert_1.default)(nibbleSplit.length === 32, "Encountered invalid ipv6 address length! " + nibbleSplit.length);
      return nibbleSplit.join(".") + ".ip6.arpa";
    }
    function ipAddressFromReversAddressName(name) {
      name = name.toLowerCase();
      if (name.endsWith(".in-addr.arpa")) {
        const split = name.replace(".in-addr.arpa", "").split(".").reverse();
        return split.join(".");
      } else if (name.endsWith(".ip6.arpa")) {
        const split = name.replace(".ip6.arpa", "").split(".").reverse();
        (0, assert_1.default)(split.length === 32, "Encountered illegal length for .ip6.arpa split!");
        const parts = [];
        for (let i = 0; i < split.length; i += 4) {
          parts.push(split.slice(i, i + 4).join(""));
        }
        return shortenIPv6(parts.join(":"));
      } else {
        throw new Error("Supplied unknown reverse address name format: " + name);
      }
    }
    function getNetAddress(address, netmask) {
      (0, assert_1.default)(net_1.default.isIP(address) === net_1.default.isIP(netmask), "IP address version must match. Netmask cannot have a version different from the address!");
      if (net_1.default.isIPv4(address)) {
        const addressParts = address.split(".");
        const netmaskParts = netmask.split(".");
        const netAddressParts = new Array(4);
        for (let i = 0; i < addressParts.length; i++) {
          const addressNum = parseInt(addressParts[i]);
          const netmaskNum = parseInt(netmaskParts[i]);
          netAddressParts[i] = (addressNum & netmaskNum).toString();
        }
        return netAddressParts.join(".");
      } else if (net_1.default.isIPv6(address)) {
        const addressParts = enlargeIPv6(address).split(":");
        const netmaskParts = enlargeIPv6(netmask).split(":");
        const netAddressParts = new Array(8);
        for (let i = 0; i < addressParts.length; i++) {
          const addressNum = parseInt(addressParts[i], 16);
          const netmaskNum = parseInt(netmaskParts[i], 16);
          netAddressParts[i] = (addressNum & netmaskNum).toString(16);
        }
        return shortenIPv6(enlargeIPv6(netAddressParts.join(":")));
      } else {
        throw new Error("Illegal argument. Address is not an ip address!");
      }
    }
  }
});

// node_modules/futoin-hkdf/hkdf.js
var require_hkdf = __commonJS({
  "node_modules/futoin-hkdf/hkdf.js"(exports2, module2) {
    "use strict";
    var { Buffer: Buffer2 } = require("buffer");
    var { createHash: createHash2, createHmac } = require("crypto");
    var g_digestLenCache = {};
    var hash_length = (hash) => {
      switch (hash) {
        case "sha256":
          return 32;
        case "sha512":
          return 64;
        case "sha224":
          return 28;
        case "sha384":
          return 48;
        case "sha3-256":
          return 32;
        case "sha3-512":
          return 64;
        case "sha3-224":
          return 28;
        case "sha3-384":
          return 48;
        case "blake2s256":
          return 32;
        case "blake2b512":
          return 64;
        case "sha1":
          return 20;
        case "md5":
          return 16;
        default: {
          let len = g_digestLenCache[hash];
          if (len === void 0) {
            len = createHash2(hash).digest().length;
            g_digestLenCache[hash] = len;
          }
          return len;
        }
      }
    };
    var hkdf_extract = (hash, hash_len, ikm, salt) => {
      const b_ikm = Buffer2.isBuffer(ikm) ? ikm : Buffer2.from(ikm);
      const b_salt = salt && salt.length ? Buffer2.from(salt) : Buffer2.alloc(hash_len, 0);
      return createHmac(hash, b_salt).update(b_ikm).digest();
    };
    var hkdf_expand = (hash, hash_len, prk, length, info) => {
      const b_info = Buffer2.isBuffer(info) ? info : Buffer2.from(info || "");
      const info_len = b_info.length;
      const steps = Math.ceil(length / hash_len);
      if (steps > 255) {
        throw new Error(`OKM length ${length} is too long for ${hash} hash`);
      }
      const t = Buffer2.alloc(hash_len * steps + info_len + 1);
      for (let c = 1, start = 0, end = 0; c <= steps; ++c) {
        b_info.copy(t, end);
        t[end + info_len] = c;
        createHmac(hash, prk).update(t.slice(start, end + info_len + 1)).digest().copy(t, end);
        start = end;
        end += hash_len;
      }
      return t.slice(0, length);
    };
    function hkdf(ikm, length, { salt = "", info = "", hash = "SHA-256" } = {}) {
      hash = hash.toLowerCase().replace("-", "");
      const hash_len = hash_length(hash);
      const prk = hkdf_extract(hash, hash_len, ikm, salt);
      return hkdf_expand(hash, hash_len, prk, length, info);
    }
    Object.defineProperties(hkdf, {
      hash_length: {
        configurable: false,
        enumerable: false,
        writable: false,
        value: hash_length
      },
      extract: {
        configurable: false,
        enumerable: false,
        writable: false,
        value: hkdf_extract
      },
      expand: {
        configurable: false,
        enumerable: false,
        writable: false,
        value: hkdf_expand
      }
    });
    module2.exports = hkdf;
  }
});

// node_modules/@noble/ciphers/utils.js
var require_utils = __commonJS({
  "node_modules/@noble/ciphers/utils.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: true });
    exports2.wrapCipher = exports2.Hash = exports2.nextTick = exports2.isLE = void 0;
    exports2.isBytes = isBytes;
    exports2.abool = abool;
    exports2.anumber = anumber;
    exports2.abytes = abytes;
    exports2.ahash = ahash;
    exports2.aexists = aexists;
    exports2.aoutput = aoutput;
    exports2.u8 = u8;
    exports2.u32 = u32;
    exports2.clean = clean;
    exports2.createView = createView;
    exports2.bytesToHex = bytesToHex;
    exports2.hexToBytes = hexToBytes;
    exports2.hexToNumber = hexToNumber;
    exports2.bytesToNumberBE = bytesToNumberBE;
    exports2.numberToBytesBE = numberToBytesBE;
    exports2.utf8ToBytes = utf8ToBytes;
    exports2.bytesToUtf8 = bytesToUtf8;
    exports2.toBytes = toBytes;
    exports2.overlapBytes = overlapBytes;
    exports2.complexOverlapBytes = complexOverlapBytes;
    exports2.concatBytes = concatBytes;
    exports2.checkOpts = checkOpts;
    exports2.equalBytes = equalBytes;
    exports2.getOutput = getOutput;
    exports2.setBigUint64 = setBigUint64;
    exports2.u64Lengths = u64Lengths;
    exports2.isAligned32 = isAligned32;
    exports2.copyBytes = copyBytes;
    function isBytes(a) {
      return a instanceof Uint8Array || ArrayBuffer.isView(a) && a.constructor.name === "Uint8Array";
    }
    function abool(b) {
      if (typeof b !== "boolean")
        throw new Error(`boolean expected, not ${b}`);
    }
    function anumber(n) {
      if (!Number.isSafeInteger(n) || n < 0)
        throw new Error("positive integer expected, got " + n);
    }
    function abytes(b, ...lengths) {
      if (!isBytes(b))
        throw new Error("Uint8Array expected");
      if (lengths.length > 0 && !lengths.includes(b.length))
        throw new Error("Uint8Array expected of length " + lengths + ", got length=" + b.length);
    }
    function ahash(h) {
      if (typeof h !== "function" || typeof h.create !== "function")
        throw new Error("Hash should be wrapped by utils.createHasher");
      anumber(h.outputLen);
      anumber(h.blockLen);
    }
    function aexists(instance, checkFinished = true) {
      if (instance.destroyed)
        throw new Error("Hash instance has been destroyed");
      if (checkFinished && instance.finished)
        throw new Error("Hash#digest() has already been called");
    }
    function aoutput(out, instance) {
      abytes(out);
      const min = instance.outputLen;
      if (out.length < min) {
        throw new Error("digestInto() expects output buffer of length at least " + min);
      }
    }
    function u8(arr) {
      return new Uint8Array(arr.buffer, arr.byteOffset, arr.byteLength);
    }
    function u32(arr) {
      return new Uint32Array(arr.buffer, arr.byteOffset, Math.floor(arr.byteLength / 4));
    }
    function clean(...arrays) {
      for (let i = 0; i < arrays.length; i++) {
        arrays[i].fill(0);
      }
    }
    function createView(arr) {
      return new DataView(arr.buffer, arr.byteOffset, arr.byteLength);
    }
    exports2.isLE = (() => new Uint8Array(new Uint32Array([287454020]).buffer)[0] === 68)();
    var hasHexBuiltin = /* @__PURE__ */ (() => (
      // @ts-ignore
      typeof Uint8Array.from([]).toHex === "function" && typeof Uint8Array.fromHex === "function"
    ))();
    var hexes = /* @__PURE__ */ Array.from({ length: 256 }, (_, i) => i.toString(16).padStart(2, "0"));
    function bytesToHex(bytes) {
      abytes(bytes);
      if (hasHexBuiltin)
        return bytes.toHex();
      let hex = "";
      for (let i = 0; i < bytes.length; i++) {
        hex += hexes[bytes[i]];
      }
      return hex;
    }
    var asciis = { _0: 48, _9: 57, A: 65, F: 70, a: 97, f: 102 };
    function asciiToBase16(ch) {
      if (ch >= asciis._0 && ch <= asciis._9)
        return ch - asciis._0;
      if (ch >= asciis.A && ch <= asciis.F)
        return ch - (asciis.A - 10);
      if (ch >= asciis.a && ch <= asciis.f)
        return ch - (asciis.a - 10);
      return;
    }
    function hexToBytes(hex) {
      if (typeof hex !== "string")
        throw new Error("hex string expected, got " + typeof hex);
      if (hasHexBuiltin)
        return Uint8Array.fromHex(hex);
      const hl = hex.length;
      const al = hl / 2;
      if (hl % 2)
        throw new Error("hex string expected, got unpadded hex of length " + hl);
      const array = new Uint8Array(al);
      for (let ai = 0, hi = 0; ai < al; ai++, hi += 2) {
        const n1 = asciiToBase16(hex.charCodeAt(hi));
        const n2 = asciiToBase16(hex.charCodeAt(hi + 1));
        if (n1 === void 0 || n2 === void 0) {
          const char = hex[hi] + hex[hi + 1];
          throw new Error('hex string expected, got non-hex character "' + char + '" at index ' + hi);
        }
        array[ai] = n1 * 16 + n2;
      }
      return array;
    }
    function hexToNumber(hex) {
      if (typeof hex !== "string")
        throw new Error("hex string expected, got " + typeof hex);
      return BigInt(hex === "" ? "0" : "0x" + hex);
    }
    function bytesToNumberBE(bytes) {
      return hexToNumber(bytesToHex(bytes));
    }
    function numberToBytesBE(n, len) {
      return hexToBytes(n.toString(16).padStart(len * 2, "0"));
    }
    var nextTick = async () => {
    };
    exports2.nextTick = nextTick;
    function utf8ToBytes(str) {
      if (typeof str !== "string")
        throw new Error("string expected");
      return new Uint8Array(new TextEncoder().encode(str));
    }
    function bytesToUtf8(bytes) {
      return new TextDecoder().decode(bytes);
    }
    function toBytes(data) {
      if (typeof data === "string")
        data = utf8ToBytes(data);
      else if (isBytes(data))
        data = copyBytes(data);
      else
        throw new Error("Uint8Array expected, got " + typeof data);
      return data;
    }
    function overlapBytes(a, b) {
      return a.buffer === b.buffer && // best we can do, may fail with an obscure Proxy
      a.byteOffset < b.byteOffset + b.byteLength && // a starts before b end
      b.byteOffset < a.byteOffset + a.byteLength;
    }
    function complexOverlapBytes(input, output) {
      if (overlapBytes(input, output) && input.byteOffset < output.byteOffset)
        throw new Error("complex overlap of input and output is not supported");
    }
    function concatBytes(...arrays) {
      let sum = 0;
      for (let i = 0; i < arrays.length; i++) {
        const a = arrays[i];
        abytes(a);
        sum += a.length;
      }
      const res = new Uint8Array(sum);
      for (let i = 0, pad = 0; i < arrays.length; i++) {
        const a = arrays[i];
        res.set(a, pad);
        pad += a.length;
      }
      return res;
    }
    function checkOpts(defaults, opts) {
      if (opts == null || typeof opts !== "object")
        throw new Error("options must be defined");
      const merged = Object.assign(defaults, opts);
      return merged;
    }
    function equalBytes(a, b) {
      if (a.length !== b.length)
        return false;
      let diff = 0;
      for (let i = 0; i < a.length; i++)
        diff |= a[i] ^ b[i];
      return diff === 0;
    }
    var Hash = class {
    };
    exports2.Hash = Hash;
    var wrapCipher = /* @__NO_SIDE_EFFECTS__ */ (params, constructor) => {
      function wrappedCipher(key, ...args) {
        abytes(key);
        if (!exports2.isLE)
          throw new Error("Non little-endian hardware is not yet supported");
        if (params.nonceLength !== void 0) {
          const nonce = args[0];
          if (!nonce)
            throw new Error("nonce / iv required");
          if (params.varSizeNonce)
            abytes(nonce);
          else
            abytes(nonce, params.nonceLength);
        }
        const tagl = params.tagLength;
        if (tagl && args[1] !== void 0) {
          abytes(args[1]);
        }
        const cipher = constructor(key, ...args);
        const checkOutput = (fnLength, output) => {
          if (output !== void 0) {
            if (fnLength !== 2)
              throw new Error("cipher output not supported");
            abytes(output);
          }
        };
        let called = false;
        const wrCipher = {
          encrypt(data, output) {
            if (called)
              throw new Error("cannot encrypt() twice with same key + nonce");
            called = true;
            abytes(data);
            checkOutput(cipher.encrypt.length, output);
            return cipher.encrypt(data, output);
          },
          decrypt(data, output) {
            abytes(data);
            if (tagl && data.length < tagl)
              throw new Error("invalid ciphertext length: smaller than tagLength=" + tagl);
            checkOutput(cipher.decrypt.length, output);
            return cipher.decrypt(data, output);
          }
        };
        return wrCipher;
      }
      Object.assign(wrappedCipher, params);
      return wrappedCipher;
    };
    exports2.wrapCipher = wrapCipher;
    function getOutput(expectedLength, out, onlyAligned = true) {
      if (out === void 0)
        return new Uint8Array(expectedLength);
      if (out.length !== expectedLength)
        throw new Error("invalid output length, expected " + expectedLength + ", got: " + out.length);
      if (onlyAligned && !isAligned32(out))
        throw new Error("invalid output, must be aligned");
      return out;
    }
    function setBigUint64(view, byteOffset, value, isLE) {
      if (typeof view.setBigUint64 === "function")
        return view.setBigUint64(byteOffset, value, isLE);
      const _32n = BigInt(32);
      const _u32_max = BigInt(4294967295);
      const wh = Number(value >> _32n & _u32_max);
      const wl = Number(value & _u32_max);
      const h = isLE ? 4 : 0;
      const l = isLE ? 0 : 4;
      view.setUint32(byteOffset + h, wh, isLE);
      view.setUint32(byteOffset + l, wl, isLE);
    }
    function u64Lengths(dataLength, aadLength, isLE) {
      abool(isLE);
      const num = new Uint8Array(16);
      const view = createView(num);
      setBigUint64(view, 0, BigInt(aadLength), isLE);
      setBigUint64(view, 8, BigInt(dataLength), isLE);
      return num;
    }
    function isAligned32(bytes) {
      return bytes.byteOffset % 4 === 0;
    }
    function copyBytes(bytes) {
      return Uint8Array.from(bytes);
    }
  }
});

// node_modules/@noble/ciphers/_arx.js
var require_arx = __commonJS({
  "node_modules/@noble/ciphers/_arx.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: true });
    exports2.rotl = rotl;
    exports2.createCipher = createCipher;
    var utils_ts_1 = require_utils();
    var _utf8ToBytes = (str) => Uint8Array.from(str.split("").map((c) => c.charCodeAt(0)));
    var sigma16 = _utf8ToBytes("expand 16-byte k");
    var sigma32 = _utf8ToBytes("expand 32-byte k");
    var sigma16_32 = (0, utils_ts_1.u32)(sigma16);
    var sigma32_32 = (0, utils_ts_1.u32)(sigma32);
    function rotl(a, b) {
      return a << b | a >>> 32 - b;
    }
    function isAligned32(b) {
      return b.byteOffset % 4 === 0;
    }
    var BLOCK_LEN = 64;
    var BLOCK_LEN32 = 16;
    var MAX_COUNTER = 2 ** 32 - 1;
    var U32_EMPTY = new Uint32Array();
    function runCipher(core, sigma, key, nonce, data, output, counter, rounds) {
      const len = data.length;
      const block = new Uint8Array(BLOCK_LEN);
      const b32 = (0, utils_ts_1.u32)(block);
      const isAligned = isAligned32(data) && isAligned32(output);
      const d32 = isAligned ? (0, utils_ts_1.u32)(data) : U32_EMPTY;
      const o32 = isAligned ? (0, utils_ts_1.u32)(output) : U32_EMPTY;
      for (let pos = 0; pos < len; counter++) {
        core(sigma, key, nonce, b32, counter, rounds);
        if (counter >= MAX_COUNTER)
          throw new Error("arx: counter overflow");
        const take = Math.min(BLOCK_LEN, len - pos);
        if (isAligned && take === BLOCK_LEN) {
          const pos32 = pos / 4;
          if (pos % 4 !== 0)
            throw new Error("arx: invalid block position");
          for (let j = 0, posj; j < BLOCK_LEN32; j++) {
            posj = pos32 + j;
            o32[posj] = d32[posj] ^ b32[j];
          }
          pos += BLOCK_LEN;
          continue;
        }
        for (let j = 0, posj; j < take; j++) {
          posj = pos + j;
          output[posj] = data[posj] ^ block[j];
        }
        pos += take;
      }
    }
    function createCipher(core, opts) {
      const { allowShortKeys, extendNonceFn, counterLength, counterRight, rounds } = (0, utils_ts_1.checkOpts)({ allowShortKeys: false, counterLength: 8, counterRight: false, rounds: 20 }, opts);
      if (typeof core !== "function")
        throw new Error("core must be a function");
      (0, utils_ts_1.anumber)(counterLength);
      (0, utils_ts_1.anumber)(rounds);
      (0, utils_ts_1.abool)(counterRight);
      (0, utils_ts_1.abool)(allowShortKeys);
      return (key, nonce, data, output, counter = 0) => {
        (0, utils_ts_1.abytes)(key);
        (0, utils_ts_1.abytes)(nonce);
        (0, utils_ts_1.abytes)(data);
        const len = data.length;
        if (output === void 0)
          output = new Uint8Array(len);
        (0, utils_ts_1.abytes)(output);
        (0, utils_ts_1.anumber)(counter);
        if (counter < 0 || counter >= MAX_COUNTER)
          throw new Error("arx: counter overflow");
        if (output.length < len)
          throw new Error(`arx: output (${output.length}) is shorter than data (${len})`);
        const toClean = [];
        let l = key.length;
        let k;
        let sigma;
        if (l === 32) {
          toClean.push(k = (0, utils_ts_1.copyBytes)(key));
          sigma = sigma32_32;
        } else if (l === 16 && allowShortKeys) {
          k = new Uint8Array(32);
          k.set(key);
          k.set(key, 16);
          sigma = sigma16_32;
          toClean.push(k);
        } else {
          throw new Error(`arx: invalid 32-byte key, got length=${l}`);
        }
        if (!isAligned32(nonce))
          toClean.push(nonce = (0, utils_ts_1.copyBytes)(nonce));
        const k32 = (0, utils_ts_1.u32)(k);
        if (extendNonceFn) {
          if (nonce.length !== 24)
            throw new Error(`arx: extended nonce must be 24 bytes`);
          extendNonceFn(sigma, k32, (0, utils_ts_1.u32)(nonce.subarray(0, 16)), k32);
          nonce = nonce.subarray(16);
        }
        const nonceNcLen = 16 - counterLength;
        if (nonceNcLen !== nonce.length)
          throw new Error(`arx: nonce must be ${nonceNcLen} or 16 bytes`);
        if (nonceNcLen !== 12) {
          const nc = new Uint8Array(12);
          nc.set(nonce, counterRight ? 0 : 12 - nonce.length);
          nonce = nc;
          toClean.push(nonce);
        }
        const n32 = (0, utils_ts_1.u32)(nonce);
        runCipher(core, sigma, k32, n32, data, output, counter, rounds);
        (0, utils_ts_1.clean)(...toClean);
        return output;
      };
    }
  }
});

// node_modules/@noble/ciphers/_poly1305.js
var require_poly1305 = __commonJS({
  "node_modules/@noble/ciphers/_poly1305.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: true });
    exports2.poly1305 = void 0;
    exports2.wrapConstructorWithKey = wrapConstructorWithKey;
    var utils_ts_1 = require_utils();
    var u8to16 = (a, i) => a[i++] & 255 | (a[i++] & 255) << 8;
    var Poly1305 = class {
      constructor(key) {
        this.blockLen = 16;
        this.outputLen = 16;
        this.buffer = new Uint8Array(16);
        this.r = new Uint16Array(10);
        this.h = new Uint16Array(10);
        this.pad = new Uint16Array(8);
        this.pos = 0;
        this.finished = false;
        key = (0, utils_ts_1.toBytes)(key);
        (0, utils_ts_1.abytes)(key, 32);
        const t0 = u8to16(key, 0);
        const t1 = u8to16(key, 2);
        const t2 = u8to16(key, 4);
        const t3 = u8to16(key, 6);
        const t4 = u8to16(key, 8);
        const t5 = u8to16(key, 10);
        const t6 = u8to16(key, 12);
        const t7 = u8to16(key, 14);
        this.r[0] = t0 & 8191;
        this.r[1] = (t0 >>> 13 | t1 << 3) & 8191;
        this.r[2] = (t1 >>> 10 | t2 << 6) & 7939;
        this.r[3] = (t2 >>> 7 | t3 << 9) & 8191;
        this.r[4] = (t3 >>> 4 | t4 << 12) & 255;
        this.r[5] = t4 >>> 1 & 8190;
        this.r[6] = (t4 >>> 14 | t5 << 2) & 8191;
        this.r[7] = (t5 >>> 11 | t6 << 5) & 8065;
        this.r[8] = (t6 >>> 8 | t7 << 8) & 8191;
        this.r[9] = t7 >>> 5 & 127;
        for (let i = 0; i < 8; i++)
          this.pad[i] = u8to16(key, 16 + 2 * i);
      }
      process(data, offset, isLast = false) {
        const hibit = isLast ? 0 : 1 << 11;
        const { h, r } = this;
        const r0 = r[0];
        const r1 = r[1];
        const r2 = r[2];
        const r3 = r[3];
        const r4 = r[4];
        const r5 = r[5];
        const r6 = r[6];
        const r7 = r[7];
        const r8 = r[8];
        const r9 = r[9];
        const t0 = u8to16(data, offset + 0);
        const t1 = u8to16(data, offset + 2);
        const t2 = u8to16(data, offset + 4);
        const t3 = u8to16(data, offset + 6);
        const t4 = u8to16(data, offset + 8);
        const t5 = u8to16(data, offset + 10);
        const t6 = u8to16(data, offset + 12);
        const t7 = u8to16(data, offset + 14);
        let h0 = h[0] + (t0 & 8191);
        let h1 = h[1] + ((t0 >>> 13 | t1 << 3) & 8191);
        let h2 = h[2] + ((t1 >>> 10 | t2 << 6) & 8191);
        let h3 = h[3] + ((t2 >>> 7 | t3 << 9) & 8191);
        let h4 = h[4] + ((t3 >>> 4 | t4 << 12) & 8191);
        let h5 = h[5] + (t4 >>> 1 & 8191);
        let h6 = h[6] + ((t4 >>> 14 | t5 << 2) & 8191);
        let h7 = h[7] + ((t5 >>> 11 | t6 << 5) & 8191);
        let h8 = h[8] + ((t6 >>> 8 | t7 << 8) & 8191);
        let h9 = h[9] + (t7 >>> 5 | hibit);
        let c = 0;
        let d0 = c + h0 * r0 + h1 * (5 * r9) + h2 * (5 * r8) + h3 * (5 * r7) + h4 * (5 * r6);
        c = d0 >>> 13;
        d0 &= 8191;
        d0 += h5 * (5 * r5) + h6 * (5 * r4) + h7 * (5 * r3) + h8 * (5 * r2) + h9 * (5 * r1);
        c += d0 >>> 13;
        d0 &= 8191;
        let d1 = c + h0 * r1 + h1 * r0 + h2 * (5 * r9) + h3 * (5 * r8) + h4 * (5 * r7);
        c = d1 >>> 13;
        d1 &= 8191;
        d1 += h5 * (5 * r6) + h6 * (5 * r5) + h7 * (5 * r4) + h8 * (5 * r3) + h9 * (5 * r2);
        c += d1 >>> 13;
        d1 &= 8191;
        let d2 = c + h0 * r2 + h1 * r1 + h2 * r0 + h3 * (5 * r9) + h4 * (5 * r8);
        c = d2 >>> 13;
        d2 &= 8191;
        d2 += h5 * (5 * r7) + h6 * (5 * r6) + h7 * (5 * r5) + h8 * (5 * r4) + h9 * (5 * r3);
        c += d2 >>> 13;
        d2 &= 8191;
        let d3 = c + h0 * r3 + h1 * r2 + h2 * r1 + h3 * r0 + h4 * (5 * r9);
        c = d3 >>> 13;
        d3 &= 8191;
        d3 += h5 * (5 * r8) + h6 * (5 * r7) + h7 * (5 * r6) + h8 * (5 * r5) + h9 * (5 * r4);
        c += d3 >>> 13;
        d3 &= 8191;
        let d4 = c + h0 * r4 + h1 * r3 + h2 * r2 + h3 * r1 + h4 * r0;
        c = d4 >>> 13;
        d4 &= 8191;
        d4 += h5 * (5 * r9) + h6 * (5 * r8) + h7 * (5 * r7) + h8 * (5 * r6) + h9 * (5 * r5);
        c += d4 >>> 13;
        d4 &= 8191;
        let d5 = c + h0 * r5 + h1 * r4 + h2 * r3 + h3 * r2 + h4 * r1;
        c = d5 >>> 13;
        d5 &= 8191;
        d5 += h5 * r0 + h6 * (5 * r9) + h7 * (5 * r8) + h8 * (5 * r7) + h9 * (5 * r6);
        c += d5 >>> 13;
        d5 &= 8191;
        let d6 = c + h0 * r6 + h1 * r5 + h2 * r4 + h3 * r3 + h4 * r2;
        c = d6 >>> 13;
        d6 &= 8191;
        d6 += h5 * r1 + h6 * r0 + h7 * (5 * r9) + h8 * (5 * r8) + h9 * (5 * r7);
        c += d6 >>> 13;
        d6 &= 8191;
        let d7 = c + h0 * r7 + h1 * r6 + h2 * r5 + h3 * r4 + h4 * r3;
        c = d7 >>> 13;
        d7 &= 8191;
        d7 += h5 * r2 + h6 * r1 + h7 * r0 + h8 * (5 * r9) + h9 * (5 * r8);
        c += d7 >>> 13;
        d7 &= 8191;
        let d8 = c + h0 * r8 + h1 * r7 + h2 * r6 + h3 * r5 + h4 * r4;
        c = d8 >>> 13;
        d8 &= 8191;
        d8 += h5 * r3 + h6 * r2 + h7 * r1 + h8 * r0 + h9 * (5 * r9);
        c += d8 >>> 13;
        d8 &= 8191;
        let d9 = c + h0 * r9 + h1 * r8 + h2 * r7 + h3 * r6 + h4 * r5;
        c = d9 >>> 13;
        d9 &= 8191;
        d9 += h5 * r4 + h6 * r3 + h7 * r2 + h8 * r1 + h9 * r0;
        c += d9 >>> 13;
        d9 &= 8191;
        c = (c << 2) + c | 0;
        c = c + d0 | 0;
        d0 = c & 8191;
        c = c >>> 13;
        d1 += c;
        h[0] = d0;
        h[1] = d1;
        h[2] = d2;
        h[3] = d3;
        h[4] = d4;
        h[5] = d5;
        h[6] = d6;
        h[7] = d7;
        h[8] = d8;
        h[9] = d9;
      }
      finalize() {
        const { h, pad } = this;
        const g = new Uint16Array(10);
        let c = h[1] >>> 13;
        h[1] &= 8191;
        for (let i = 2; i < 10; i++) {
          h[i] += c;
          c = h[i] >>> 13;
          h[i] &= 8191;
        }
        h[0] += c * 5;
        c = h[0] >>> 13;
        h[0] &= 8191;
        h[1] += c;
        c = h[1] >>> 13;
        h[1] &= 8191;
        h[2] += c;
        g[0] = h[0] + 5;
        c = g[0] >>> 13;
        g[0] &= 8191;
        for (let i = 1; i < 10; i++) {
          g[i] = h[i] + c;
          c = g[i] >>> 13;
          g[i] &= 8191;
        }
        g[9] -= 1 << 13;
        let mask = (c ^ 1) - 1;
        for (let i = 0; i < 10; i++)
          g[i] &= mask;
        mask = ~mask;
        for (let i = 0; i < 10; i++)
          h[i] = h[i] & mask | g[i];
        h[0] = (h[0] | h[1] << 13) & 65535;
        h[1] = (h[1] >>> 3 | h[2] << 10) & 65535;
        h[2] = (h[2] >>> 6 | h[3] << 7) & 65535;
        h[3] = (h[3] >>> 9 | h[4] << 4) & 65535;
        h[4] = (h[4] >>> 12 | h[5] << 1 | h[6] << 14) & 65535;
        h[5] = (h[6] >>> 2 | h[7] << 11) & 65535;
        h[6] = (h[7] >>> 5 | h[8] << 8) & 65535;
        h[7] = (h[8] >>> 8 | h[9] << 5) & 65535;
        let f = h[0] + pad[0];
        h[0] = f & 65535;
        for (let i = 1; i < 8; i++) {
          f = (h[i] + pad[i] | 0) + (f >>> 16) | 0;
          h[i] = f & 65535;
        }
        (0, utils_ts_1.clean)(g);
      }
      update(data) {
        (0, utils_ts_1.aexists)(this);
        data = (0, utils_ts_1.toBytes)(data);
        (0, utils_ts_1.abytes)(data);
        const { buffer, blockLen } = this;
        const len = data.length;
        for (let pos = 0; pos < len; ) {
          const take = Math.min(blockLen - this.pos, len - pos);
          if (take === blockLen) {
            for (; blockLen <= len - pos; pos += blockLen)
              this.process(data, pos);
            continue;
          }
          buffer.set(data.subarray(pos, pos + take), this.pos);
          this.pos += take;
          pos += take;
          if (this.pos === blockLen) {
            this.process(buffer, 0, false);
            this.pos = 0;
          }
        }
        return this;
      }
      destroy() {
        (0, utils_ts_1.clean)(this.h, this.r, this.buffer, this.pad);
      }
      digestInto(out) {
        (0, utils_ts_1.aexists)(this);
        (0, utils_ts_1.aoutput)(out, this);
        this.finished = true;
        const { buffer, h } = this;
        let { pos } = this;
        if (pos) {
          buffer[pos++] = 1;
          for (; pos < 16; pos++)
            buffer[pos] = 0;
          this.process(buffer, 0, true);
        }
        this.finalize();
        let opos = 0;
        for (let i = 0; i < 8; i++) {
          out[opos++] = h[i] >>> 0;
          out[opos++] = h[i] >>> 8;
        }
        return out;
      }
      digest() {
        const { buffer, outputLen } = this;
        this.digestInto(buffer);
        const res = buffer.slice(0, outputLen);
        this.destroy();
        return res;
      }
    };
    function wrapConstructorWithKey(hashCons) {
      const hashC = (msg, key) => hashCons(key).update((0, utils_ts_1.toBytes)(msg)).digest();
      const tmp = hashCons(new Uint8Array(32));
      hashC.outputLen = tmp.outputLen;
      hashC.blockLen = tmp.blockLen;
      hashC.create = (key) => hashCons(key);
      return hashC;
    }
    exports2.poly1305 = wrapConstructorWithKey((key) => new Poly1305(key));
  }
});

// node_modules/@noble/ciphers/chacha.js
var require_chacha = __commonJS({
  "node_modules/@noble/ciphers/chacha.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: true });
    exports2.xchacha20poly1305 = exports2.chacha20poly1305 = exports2._poly1305_aead = exports2.chacha12 = exports2.chacha8 = exports2.xchacha20 = exports2.chacha20 = exports2.chacha20orig = void 0;
    exports2.hchacha = hchacha;
    var _arx_ts_1 = require_arx();
    var _poly1305_ts_1 = require_poly1305();
    var utils_ts_1 = require_utils();
    function chachaCore(s, k, n, out, cnt, rounds = 20) {
      let y00 = s[0], y01 = s[1], y02 = s[2], y03 = s[3], y04 = k[0], y05 = k[1], y06 = k[2], y07 = k[3], y08 = k[4], y09 = k[5], y10 = k[6], y11 = k[7], y12 = cnt, y13 = n[0], y14 = n[1], y15 = n[2];
      let x00 = y00, x01 = y01, x02 = y02, x03 = y03, x04 = y04, x05 = y05, x06 = y06, x07 = y07, x08 = y08, x09 = y09, x10 = y10, x11 = y11, x12 = y12, x13 = y13, x14 = y14, x15 = y15;
      for (let r = 0; r < rounds; r += 2) {
        x00 = x00 + x04 | 0;
        x12 = (0, _arx_ts_1.rotl)(x12 ^ x00, 16);
        x08 = x08 + x12 | 0;
        x04 = (0, _arx_ts_1.rotl)(x04 ^ x08, 12);
        x00 = x00 + x04 | 0;
        x12 = (0, _arx_ts_1.rotl)(x12 ^ x00, 8);
        x08 = x08 + x12 | 0;
        x04 = (0, _arx_ts_1.rotl)(x04 ^ x08, 7);
        x01 = x01 + x05 | 0;
        x13 = (0, _arx_ts_1.rotl)(x13 ^ x01, 16);
        x09 = x09 + x13 | 0;
        x05 = (0, _arx_ts_1.rotl)(x05 ^ x09, 12);
        x01 = x01 + x05 | 0;
        x13 = (0, _arx_ts_1.rotl)(x13 ^ x01, 8);
        x09 = x09 + x13 | 0;
        x05 = (0, _arx_ts_1.rotl)(x05 ^ x09, 7);
        x02 = x02 + x06 | 0;
        x14 = (0, _arx_ts_1.rotl)(x14 ^ x02, 16);
        x10 = x10 + x14 | 0;
        x06 = (0, _arx_ts_1.rotl)(x06 ^ x10, 12);
        x02 = x02 + x06 | 0;
        x14 = (0, _arx_ts_1.rotl)(x14 ^ x02, 8);
        x10 = x10 + x14 | 0;
        x06 = (0, _arx_ts_1.rotl)(x06 ^ x10, 7);
        x03 = x03 + x07 | 0;
        x15 = (0, _arx_ts_1.rotl)(x15 ^ x03, 16);
        x11 = x11 + x15 | 0;
        x07 = (0, _arx_ts_1.rotl)(x07 ^ x11, 12);
        x03 = x03 + x07 | 0;
        x15 = (0, _arx_ts_1.rotl)(x15 ^ x03, 8);
        x11 = x11 + x15 | 0;
        x07 = (0, _arx_ts_1.rotl)(x07 ^ x11, 7);
        x00 = x00 + x05 | 0;
        x15 = (0, _arx_ts_1.rotl)(x15 ^ x00, 16);
        x10 = x10 + x15 | 0;
        x05 = (0, _arx_ts_1.rotl)(x05 ^ x10, 12);
        x00 = x00 + x05 | 0;
        x15 = (0, _arx_ts_1.rotl)(x15 ^ x00, 8);
        x10 = x10 + x15 | 0;
        x05 = (0, _arx_ts_1.rotl)(x05 ^ x10, 7);
        x01 = x01 + x06 | 0;
        x12 = (0, _arx_ts_1.rotl)(x12 ^ x01, 16);
        x11 = x11 + x12 | 0;
        x06 = (0, _arx_ts_1.rotl)(x06 ^ x11, 12);
        x01 = x01 + x06 | 0;
        x12 = (0, _arx_ts_1.rotl)(x12 ^ x01, 8);
        x11 = x11 + x12 | 0;
        x06 = (0, _arx_ts_1.rotl)(x06 ^ x11, 7);
        x02 = x02 + x07 | 0;
        x13 = (0, _arx_ts_1.rotl)(x13 ^ x02, 16);
        x08 = x08 + x13 | 0;
        x07 = (0, _arx_ts_1.rotl)(x07 ^ x08, 12);
        x02 = x02 + x07 | 0;
        x13 = (0, _arx_ts_1.rotl)(x13 ^ x02, 8);
        x08 = x08 + x13 | 0;
        x07 = (0, _arx_ts_1.rotl)(x07 ^ x08, 7);
        x03 = x03 + x04 | 0;
        x14 = (0, _arx_ts_1.rotl)(x14 ^ x03, 16);
        x09 = x09 + x14 | 0;
        x04 = (0, _arx_ts_1.rotl)(x04 ^ x09, 12);
        x03 = x03 + x04 | 0;
        x14 = (0, _arx_ts_1.rotl)(x14 ^ x03, 8);
        x09 = x09 + x14 | 0;
        x04 = (0, _arx_ts_1.rotl)(x04 ^ x09, 7);
      }
      let oi = 0;
      out[oi++] = y00 + x00 | 0;
      out[oi++] = y01 + x01 | 0;
      out[oi++] = y02 + x02 | 0;
      out[oi++] = y03 + x03 | 0;
      out[oi++] = y04 + x04 | 0;
      out[oi++] = y05 + x05 | 0;
      out[oi++] = y06 + x06 | 0;
      out[oi++] = y07 + x07 | 0;
      out[oi++] = y08 + x08 | 0;
      out[oi++] = y09 + x09 | 0;
      out[oi++] = y10 + x10 | 0;
      out[oi++] = y11 + x11 | 0;
      out[oi++] = y12 + x12 | 0;
      out[oi++] = y13 + x13 | 0;
      out[oi++] = y14 + x14 | 0;
      out[oi++] = y15 + x15 | 0;
    }
    function hchacha(s, k, i, o32) {
      let x00 = s[0], x01 = s[1], x02 = s[2], x03 = s[3], x04 = k[0], x05 = k[1], x06 = k[2], x07 = k[3], x08 = k[4], x09 = k[5], x10 = k[6], x11 = k[7], x12 = i[0], x13 = i[1], x14 = i[2], x15 = i[3];
      for (let r = 0; r < 20; r += 2) {
        x00 = x00 + x04 | 0;
        x12 = (0, _arx_ts_1.rotl)(x12 ^ x00, 16);
        x08 = x08 + x12 | 0;
        x04 = (0, _arx_ts_1.rotl)(x04 ^ x08, 12);
        x00 = x00 + x04 | 0;
        x12 = (0, _arx_ts_1.rotl)(x12 ^ x00, 8);
        x08 = x08 + x12 | 0;
        x04 = (0, _arx_ts_1.rotl)(x04 ^ x08, 7);
        x01 = x01 + x05 | 0;
        x13 = (0, _arx_ts_1.rotl)(x13 ^ x01, 16);
        x09 = x09 + x13 | 0;
        x05 = (0, _arx_ts_1.rotl)(x05 ^ x09, 12);
        x01 = x01 + x05 | 0;
        x13 = (0, _arx_ts_1.rotl)(x13 ^ x01, 8);
        x09 = x09 + x13 | 0;
        x05 = (0, _arx_ts_1.rotl)(x05 ^ x09, 7);
        x02 = x02 + x06 | 0;
        x14 = (0, _arx_ts_1.rotl)(x14 ^ x02, 16);
        x10 = x10 + x14 | 0;
        x06 = (0, _arx_ts_1.rotl)(x06 ^ x10, 12);
        x02 = x02 + x06 | 0;
        x14 = (0, _arx_ts_1.rotl)(x14 ^ x02, 8);
        x10 = x10 + x14 | 0;
        x06 = (0, _arx_ts_1.rotl)(x06 ^ x10, 7);
        x03 = x03 + x07 | 0;
        x15 = (0, _arx_ts_1.rotl)(x15 ^ x03, 16);
        x11 = x11 + x15 | 0;
        x07 = (0, _arx_ts_1.rotl)(x07 ^ x11, 12);
        x03 = x03 + x07 | 0;
        x15 = (0, _arx_ts_1.rotl)(x15 ^ x03, 8);
        x11 = x11 + x15 | 0;
        x07 = (0, _arx_ts_1.rotl)(x07 ^ x11, 7);
        x00 = x00 + x05 | 0;
        x15 = (0, _arx_ts_1.rotl)(x15 ^ x00, 16);
        x10 = x10 + x15 | 0;
        x05 = (0, _arx_ts_1.rotl)(x05 ^ x10, 12);
        x00 = x00 + x05 | 0;
        x15 = (0, _arx_ts_1.rotl)(x15 ^ x00, 8);
        x10 = x10 + x15 | 0;
        x05 = (0, _arx_ts_1.rotl)(x05 ^ x10, 7);
        x01 = x01 + x06 | 0;
        x12 = (0, _arx_ts_1.rotl)(x12 ^ x01, 16);
        x11 = x11 + x12 | 0;
        x06 = (0, _arx_ts_1.rotl)(x06 ^ x11, 12);
        x01 = x01 + x06 | 0;
        x12 = (0, _arx_ts_1.rotl)(x12 ^ x01, 8);
        x11 = x11 + x12 | 0;
        x06 = (0, _arx_ts_1.rotl)(x06 ^ x11, 7);
        x02 = x02 + x07 | 0;
        x13 = (0, _arx_ts_1.rotl)(x13 ^ x02, 16);
        x08 = x08 + x13 | 0;
        x07 = (0, _arx_ts_1.rotl)(x07 ^ x08, 12);
        x02 = x02 + x07 | 0;
        x13 = (0, _arx_ts_1.rotl)(x13 ^ x02, 8);
        x08 = x08 + x13 | 0;
        x07 = (0, _arx_ts_1.rotl)(x07 ^ x08, 7);
        x03 = x03 + x04 | 0;
        x14 = (0, _arx_ts_1.rotl)(x14 ^ x03, 16);
        x09 = x09 + x14 | 0;
        x04 = (0, _arx_ts_1.rotl)(x04 ^ x09, 12);
        x03 = x03 + x04 | 0;
        x14 = (0, _arx_ts_1.rotl)(x14 ^ x03, 8);
        x09 = x09 + x14 | 0;
        x04 = (0, _arx_ts_1.rotl)(x04 ^ x09, 7);
      }
      let oi = 0;
      o32[oi++] = x00;
      o32[oi++] = x01;
      o32[oi++] = x02;
      o32[oi++] = x03;
      o32[oi++] = x12;
      o32[oi++] = x13;
      o32[oi++] = x14;
      o32[oi++] = x15;
    }
    exports2.chacha20orig = (0, _arx_ts_1.createCipher)(chachaCore, {
      counterRight: false,
      counterLength: 8,
      allowShortKeys: true
    });
    exports2.chacha20 = (0, _arx_ts_1.createCipher)(chachaCore, {
      counterRight: false,
      counterLength: 4,
      allowShortKeys: false
    });
    exports2.xchacha20 = (0, _arx_ts_1.createCipher)(chachaCore, {
      counterRight: false,
      counterLength: 8,
      extendNonceFn: hchacha,
      allowShortKeys: false
    });
    exports2.chacha8 = (0, _arx_ts_1.createCipher)(chachaCore, {
      counterRight: false,
      counterLength: 4,
      rounds: 8
    });
    exports2.chacha12 = (0, _arx_ts_1.createCipher)(chachaCore, {
      counterRight: false,
      counterLength: 4,
      rounds: 12
    });
    var ZEROS16 = /* @__PURE__ */ new Uint8Array(16);
    var updatePadded = (h, msg) => {
      h.update(msg);
      const left = msg.length % 16;
      if (left)
        h.update(ZEROS16.subarray(left));
    };
    var ZEROS32 = /* @__PURE__ */ new Uint8Array(32);
    function computeTag(fn, key, nonce, data, AAD) {
      const authKey = fn(key, nonce, ZEROS32);
      const h = _poly1305_ts_1.poly1305.create(authKey);
      if (AAD)
        updatePadded(h, AAD);
      updatePadded(h, data);
      const num = (0, utils_ts_1.u64Lengths)(data.length, AAD ? AAD.length : 0, true);
      h.update(num);
      const res = h.digest();
      (0, utils_ts_1.clean)(authKey, num);
      return res;
    }
    var _poly1305_aead = (xorStream) => (key, nonce, AAD) => {
      const tagLength = 16;
      return {
        encrypt(plaintext, output) {
          const plength = plaintext.length;
          output = (0, utils_ts_1.getOutput)(plength + tagLength, output, false);
          output.set(plaintext);
          const oPlain = output.subarray(0, -tagLength);
          xorStream(key, nonce, oPlain, oPlain, 1);
          const tag = computeTag(xorStream, key, nonce, oPlain, AAD);
          output.set(tag, plength);
          (0, utils_ts_1.clean)(tag);
          return output;
        },
        decrypt(ciphertext, output) {
          output = (0, utils_ts_1.getOutput)(ciphertext.length - tagLength, output, false);
          const data = ciphertext.subarray(0, -tagLength);
          const passedTag = ciphertext.subarray(-tagLength);
          const tag = computeTag(xorStream, key, nonce, data, AAD);
          if (!(0, utils_ts_1.equalBytes)(passedTag, tag))
            throw new Error("invalid tag");
          output.set(ciphertext.subarray(0, -tagLength));
          xorStream(key, nonce, output, output, 1);
          (0, utils_ts_1.clean)(tag);
          return output;
        }
      };
    };
    exports2._poly1305_aead = _poly1305_aead;
    exports2.chacha20poly1305 = (0, utils_ts_1.wrapCipher)({ blockSize: 64, nonceLength: 12, tagLength: 16 }, (0, exports2._poly1305_aead)(exports2.chacha20));
    exports2.xchacha20poly1305 = (0, utils_ts_1.wrapCipher)({ blockSize: 64, nonceLength: 24, tagLength: 16 }, (0, exports2._poly1305_aead)(exports2.xchacha20));
  }
});

// node_modules/hap-nodejs/dist/lib/util/hapCrypto.js
var require_hapCrypto = __commonJS({
  "node_modules/hap-nodejs/dist/lib/util/hapCrypto.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: true });
    exports2.generateCurve25519KeyPair = generateCurve25519KeyPair;
    exports2.generateCurve25519SharedSecKey = generateCurve25519SharedSecKey;
    exports2.HKDF = HKDF;
    exports2.writeUInt64LE = writeUInt64LE;
    exports2.chacha20_poly1305_decryptAndVerify = chacha20_poly1305_decryptAndVerify;
    exports2.chacha20_poly1305_encryptAndSeal = chacha20_poly1305_encryptAndSeal;
    exports2.layerEncrypt = layerEncrypt;
    exports2.layerDecrypt = layerDecrypt;
    var tslib_1 = (init_tslib_es6(), __toCommonJS(tslib_es6_exports));
    var assert_1 = tslib_1.__importDefault(require("assert"));
    var crypto_1 = tslib_1.__importDefault(require("crypto"));
    var futoin_hkdf_1 = tslib_1.__importDefault(require_hkdf());
    var tweetnacl_1 = tslib_1.__importDefault(require_nacl_fast());
    var vetroCipher = require_chacha().chacha20poly1305;
    function generateCurve25519KeyPair() {
      return tweetnacl_1.default.box.keyPair();
    }
    function generateCurve25519SharedSecKey(priKey, pubKey) {
      return tweetnacl_1.default.scalarMult(priKey, pubKey);
    }
    function HKDF(hashAlg, salt, ikm, info, size) {
      return (0, futoin_hkdf_1.default)(ikm, size, { hash: hashAlg, salt, info });
    }
    var MAX_UINT32 = 4294967295;
    var MAX_INT53 = 9007199254740991;
    function uintHighLow(number) {
      (0, assert_1.default)(number > -1 && number <= MAX_INT53, "number out of range");
      (0, assert_1.default)(Math.floor(number) === number, "number must be an integer");
      var high = 0;
      var signbit = number & 4294967295;
      var low = signbit < 0 ? (number & 2147483647) + 2147483648 : signbit;
      if (number > MAX_UINT32) {
        high = (number - low) / (MAX_UINT32 + 1);
      }
      return [high, low];
    }
    function writeUInt64LE(number, buffer, offset) {
      if (offset === void 0) {
        offset = 0;
      }
      var hl = uintHighLow(number);
      buffer.writeUInt32LE(hl[1], offset);
      buffer.writeUInt32LE(hl[0], offset + 4);
    }
    function chacha20_poly1305_decryptAndVerify(key, nonce, aad, ciphertext, authTag) {
      if (nonce.length < 12) {
        nonce = Buffer.concat([
          Buffer.alloc(12 - nonce.length, 0),
          nonce
        ]);
      }
      return Buffer.from(vetroCipher(key, nonce, aad || void 0).decrypt(Buffer.concat([ciphertext, authTag])));
    }
    function chacha20_poly1305_encryptAndSeal(key, nonce, aad, plaintext) {
      if (nonce.length < 12) {
        nonce = Buffer.concat([
          Buffer.alloc(12 - nonce.length, 0),
          nonce
        ]);
      }
      var sealed = Buffer.from(vetroCipher(key, nonce, aad || void 0).encrypt(plaintext));
      return { ciphertext: sealed.subarray(0, -16), authTag: sealed.subarray(-16) };
    }
    function layerEncrypt(data, encryption) {
      var result = Buffer.alloc(0);
      var total = data.length;
      for (var offset = 0; offset < total; ) {
        var length = Math.min(total - offset, 1024);
        var leLength = Buffer.alloc(2);
        leLength.writeUInt16LE(length, 0);
        var nonce = Buffer.alloc(8);
        writeUInt64LE(encryption.accessoryToControllerCount++, nonce, 0);
        var encrypted = chacha20_poly1305_encryptAndSeal(encryption.accessoryToControllerKey, nonce, leLength, data.slice(offset, offset + length));
        offset += length;
        result = Buffer.concat([result, leLength, encrypted.ciphertext, encrypted.authTag]);
      }
      return result;
    }
    function layerDecrypt(packet, encryption) {
      if (encryption.incompleteFrame) {
        packet = Buffer.concat([encryption.incompleteFrame, packet]);
        encryption.incompleteFrame = void 0;
      }
      var result = Buffer.alloc(0);
      var total = packet.length;
      for (var offset = 0; offset < total; ) {
        var realDataLength = packet.slice(offset, offset + 2).readUInt16LE(0);
        var availableDataLength = total - offset - 2 - 16;
        if (realDataLength > availableDataLength) {
          encryption.incompleteFrame = packet.slice(offset);
          break;
        }
        var nonce = Buffer.alloc(8);
        writeUInt64LE(encryption.controllerToAccessoryCount++, nonce, 0);
        var plaintext = chacha20_poly1305_decryptAndVerify(encryption.controllerToAccessoryKey, nonce, packet.slice(offset, offset + 2), packet.slice(offset + 2, offset + 2 + realDataLength), packet.slice(offset + 2 + realDataLength, offset + 2 + realDataLength + 16));
        result = Buffer.concat([result, plaintext]);
        offset += 18 + realDataLength;
      }
      return result;
    }
  }
});

// node_modules/hap-nodejs/dist/lib/util/net-utils.js
var require_net_utils = __commonJS({
  "node_modules/hap-nodejs/dist/lib/util/net-utils.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: true });
    exports2.findLoopbackAddress = findLoopbackAddress;
    exports2.getOSLoopbackAddress = getOSLoopbackAddress;
    exports2.getOSLoopbackAddressIfAvailable = getOSLoopbackAddressIfAvailable;
    var tslib_1 = (init_tslib_es6(), __toCommonJS(tslib_es6_exports));
    var os_1 = tslib_1.__importDefault(require("os"));
    function findLoopbackAddress() {
      var e_1, _a, e_2, _b;
      var ipv6 = void 0;
      var ipv6LinkLocal = void 0;
      var ipv4 = void 0;
      try {
        for (var _c = tslib_1.__values(Object.entries(os_1.default.networkInterfaces())), _d = _c.next(); !_d.done; _d = _c.next()) {
          var _e = tslib_1.__read(_d.value, 2), name = _e[0], infos = _e[1];
          var internal = false;
          if (infos) {
            try {
              for (var infos_1 = (e_2 = void 0, tslib_1.__values(infos)), infos_1_1 = infos_1.next(); !infos_1_1.done; infos_1_1 = infos_1.next()) {
                var info = infos_1_1.value;
                if (!info.internal) {
                  continue;
                }
                internal = true;
                if (info.family === "IPv4" || info.family === 4) {
                  if (!ipv4) {
                    ipv4 = info.address;
                  }
                } else if (info.family === "IPv6" || info.family === 6) {
                  if (info.scopeid) {
                    if (!ipv6LinkLocal) {
                      ipv6LinkLocal = info.address + "%" + name;
                    }
                  } else if (!ipv6) {
                    ipv6 = info.address;
                  }
                }
              }
            } catch (e_2_1) {
              e_2 = { error: e_2_1 };
            } finally {
              try {
                if (infos_1_1 && !infos_1_1.done && (_b = infos_1.return)) _b.call(infos_1);
              } finally {
                if (e_2) throw e_2.error;
              }
            }
          }
          if (internal) {
            break;
          }
        }
      } catch (e_1_1) {
        e_1 = { error: e_1_1 };
      } finally {
        try {
          if (_d && !_d.done && (_a = _c.return)) _a.call(_c);
        } finally {
          if (e_1) throw e_1.error;
        }
      }
      var address = ipv4 || ipv6 || ipv6LinkLocal;
      if (!address) {
        throw new Error("Could not find a valid loopback address on the platform!");
      }
      return address;
    }
    var loopbackAddress = void 0;
    function getOSLoopbackAddress() {
      return loopbackAddress !== null && loopbackAddress !== void 0 ? loopbackAddress : loopbackAddress = findLoopbackAddress();
    }
    function getOSLoopbackAddressIfAvailable() {
      try {
        return loopbackAddress !== null && loopbackAddress !== void 0 ? loopbackAddress : loopbackAddress = findLoopbackAddress();
      } catch (error) {
        console.log(error.stack);
        return void 0;
      }
    }
  }
});

// node_modules/hap-nodejs/dist/lib/util/uuid.js
var require_uuid = __commonJS({
  "node_modules/hap-nodejs/dist/lib/util/uuid.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: true });
    exports2.BASE_UUID = void 0;
    exports2.generate = generate;
    exports2.isValid = isValid;
    exports2.unparse = unparse;
    exports2.write = write;
    exports2.toShortForm = toShortForm;
    exports2.toLongForm = toLongForm;
    var tslib_1 = (init_tslib_es6(), __toCommonJS(tslib_es6_exports));
    var crypto_1 = tslib_1.__importDefault(require("crypto"));
    exports2.BASE_UUID = "-0000-1000-8000-0026BB765291";
    function generate(data) {
      var sha1sum = crypto_1.default.createHash("sha1");
      sha1sum.update(data);
      var s = sha1sum.digest("hex");
      var i = -1;
      return "xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx".replace(/[xy]/g, function(c) {
        i += 1;
        switch (c) {
          case "y":
            return (parseInt("0x" + s[i], 16) & 3 | 8).toString(16);
          case "x":
          default:
            return s[i];
        }
      });
    }
    var VALID_UUID_REGEX = /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i;
    function isValid(UUID) {
      return VALID_UUID_REGEX.test(UUID);
    }
    function unparse(buf, offset) {
      if (offset === void 0) {
        offset = 0;
      }
      if (typeof buf === "string" && isValid(buf)) {
        return buf;
      }
      var i = offset;
      return buf.toString("hex", i, i += 4) + "-" + buf.toString("hex", i, i += 2) + "-" + buf.toString("hex", i, i += 2) + "-" + buf.toString("hex", i, i += 2) + "-" + buf.toString("hex", i, i + 6);
    }
    function write(uuid, buf, offset) {
      if (offset === void 0) {
        offset = 0;
      }
      var buffer = Buffer.from(uuid.replace(/-/g, ""), "hex");
      if (buf) {
        buffer.copy(buf, offset);
        return buf;
      } else {
        return buffer;
      }
    }
    var SHORT_FORM_REGEX = /^0*([0-9a-f]{1,8})-([0-9a-f]{4}-){3}[0-9a-f]{12}$/i;
    function toShortForm(uuid, base) {
      if (base === void 0) {
        base = exports2.BASE_UUID;
      }
      if (!isValid(uuid)) {
        throw new TypeError("uuid was not a valid UUID or short form UUID");
      }
      if (base && !isValid("00000000" + base)) {
        throw new TypeError("base was not a valid base UUID");
      }
      if (base && !uuid.endsWith(base)) {
        return uuid.toUpperCase();
      }
      return uuid.replace(SHORT_FORM_REGEX, "$1").toUpperCase();
    }
    var VALID_SHORT_REGEX = /^[0-9a-f]{1,8}$/i;
    function toLongForm(uuid, base) {
      if (base === void 0) {
        base = exports2.BASE_UUID;
      }
      if (isValid(uuid)) {
        return uuid.toUpperCase();
      }
      if (!VALID_SHORT_REGEX.test(uuid)) {
        throw new TypeError("uuid was not a valid UUID or short form UUID");
      }
      if (!isValid("00000000" + base)) {
        throw new TypeError("base was not a valid base UUID");
      }
      return (("00000000" + uuid).substr(-8) + base).toUpperCase();
    }
  }
});

// node_modules/hap-nodejs/dist/lib/util/eventedhttp.js
var require_eventedhttp = __commonJS({
  "node_modules/hap-nodejs/dist/lib/util/eventedhttp.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: true });
    exports2.HAPConnection = exports2.HAPConnectionEvent = exports2.HAPConnectionState = exports2.EventedHTTPServer = exports2.EventedHTTPServerEvent = exports2.HAPEncryption = void 0;
    var tslib_1 = (init_tslib_es6(), __toCommonJS(tslib_es6_exports));
    var domain_formatter_1 = require_domain_formatter();
    var assert_1 = tslib_1.__importDefault(require("assert"));
    var debug_1 = tslib_1.__importDefault(require_src());
    var events_1 = require("events");
    var http_1 = tslib_1.__importDefault(require("http"));
    var net_1 = tslib_1.__importDefault(require("net"));
    var os_1 = tslib_1.__importDefault(require("os"));
    var hapCrypto = tslib_1.__importStar(require_hapCrypto());
    var net_utils_1 = require_net_utils();
    var uuid = tslib_1.__importStar(require_uuid());
    var debug = (0, debug_1.default)("HAP-NodeJS:EventedHTTPServer");
    var debugCon = (0, debug_1.default)("HAP-NodeJS:EventedHTTPServer:Connection");
    var debugEvents = (0, debug_1.default)("HAP-NodeJS:EventEmitter");
    var HAPEncryption = (
      /** @class */
      /* @__PURE__ */ (function() {
        function HAPEncryption2(clientPublicKey, secretKey, publicKey, sharedSecret, hkdfPairEncryptionKey) {
          this.accessoryToControllerCount = 0;
          this.controllerToAccessoryCount = 0;
          this.clientPublicKey = clientPublicKey;
          this.secretKey = secretKey;
          this.publicKey = publicKey;
          this.sharedSecret = sharedSecret;
          this.hkdfPairEncryptionKey = hkdfPairEncryptionKey;
          this.accessoryToControllerKey = Buffer.alloc(0);
          this.controllerToAccessoryKey = Buffer.alloc(0);
        }
        return HAPEncryption2;
      })()
    );
    exports2.HAPEncryption = HAPEncryption;
    var EventedHTTPServerEvent;
    (function(EventedHTTPServerEvent2) {
      EventedHTTPServerEvent2["LISTENING"] = "listening";
      EventedHTTPServerEvent2["CONNECTION_OPENED"] = "connection-opened";
      EventedHTTPServerEvent2["REQUEST"] = "request";
      EventedHTTPServerEvent2["CONNECTION_CLOSED"] = "connection-closed";
    })(EventedHTTPServerEvent || (exports2.EventedHTTPServerEvent = EventedHTTPServerEvent = {}));
    var EventedHTTPServer = (
      /** @class */
      (function(_super) {
        tslib_1.__extends(EventedHTTPServer2, _super);
        function EventedHTTPServer2() {
          var _this = _super.call(this) || this;
          _this.connections = /* @__PURE__ */ new Set();
          _this.connectionsByUsername = /* @__PURE__ */ new Map();
          _this.tcpServer = net_1.default.createServer();
          return _this;
        }
        EventedHTTPServer2.prototype.scheduleNextConnectionIdleTimeout = function() {
          var e_1, _a;
          this.connectionIdleTimeout = void 0;
          if (!this.tcpServer.listening) {
            return;
          }
          debug("Running idle timeout timer...");
          var currentTime = (/* @__PURE__ */ new Date()).getTime();
          var nextTimeout = -1;
          try {
            for (var _b = tslib_1.__values(this.connections), _c = _b.next(); !_c.done; _c = _b.next()) {
              var connection = _c.value;
              var timeDelta = currentTime - connection.lastSocketOperation;
              if (timeDelta >= EventedHTTPServer2.MAX_CONNECTION_IDLE_TIME) {
                debug("[%s] Closing connection as it was inactive for " + timeDelta + "ms");
                connection.close();
              } else {
                nextTimeout = Math.max(nextTimeout, EventedHTTPServer2.MAX_CONNECTION_IDLE_TIME - timeDelta);
              }
            }
          } catch (e_1_1) {
            e_1 = { error: e_1_1 };
          } finally {
            try {
              if (_c && !_c.done && (_a = _b.return)) _a.call(_b);
            } finally {
              if (e_1) throw e_1.error;
            }
          }
          if (this.connections.size >= EventedHTTPServer2.CONNECTION_TIMEOUT_LIMIT) {
            this.connectionIdleTimeout = setTimeout(this.scheduleNextConnectionIdleTimeout.bind(this), nextTimeout);
          }
        };
        EventedHTTPServer2.prototype.address = function() {
          return this.tcpServer.address();
        };
        EventedHTTPServer2.prototype.listen = function(targetPort, hostname) {
          var _this = this;
          this.tcpServer.listen(targetPort, hostname, function() {
            var address = _this.tcpServer.address();
            debug("Server listening on %s:%s", address.family === "IPv6" ? "[".concat(address.address, "]") : address.address, address.port);
            _this.connectionLoggingInterval = setInterval(function() {
              var connectionInformation = tslib_1.__spreadArray([], tslib_1.__read(_this.connections), false).map(function(connection) {
                return "".concat(connection.remoteAddress, ":").concat(connection.remotePort);
              }).join(", ");
              debug("Currently %d hap connections open: %s", _this.connections.size, connectionInformation);
            }, 6e4);
            _this.connectionLoggingInterval.unref();
            _this.emit("listening", address.port, address.address);
          });
          this.tcpServer.on("connection", this.onConnection.bind(this));
        };
        EventedHTTPServer2.prototype.stop = function() {
          var e_2, _a;
          if (this.connectionLoggingInterval != null) {
            clearInterval(this.connectionLoggingInterval);
            this.connectionLoggingInterval = void 0;
          }
          if (this.connectionIdleTimeout != null) {
            clearTimeout(this.connectionIdleTimeout);
            this.connectionIdleTimeout = void 0;
          }
          this.tcpServer.close();
          try {
            for (var _b = tslib_1.__values(this.connections), _c = _b.next(); !_c.done; _c = _b.next()) {
              var connection = _c.value;
              connection.close();
            }
          } catch (e_2_1) {
            e_2 = { error: e_2_1 };
          } finally {
            try {
              if (_c && !_c.done && (_a = _b.return)) _a.call(_b);
            } finally {
              if (e_2) throw e_2.error;
            }
          }
        };
        EventedHTTPServer2.prototype.destroy = function() {
          this.stop();
          this.removeAllListeners();
        };
        EventedHTTPServer2.prototype.broadcastEvent = function(aid, iid, value, originator, immediateDelivery) {
          var e_3, _a;
          try {
            for (var _b = tslib_1.__values(this.connections), _c = _b.next(); !_c.done; _c = _b.next()) {
              var connection = _c.value;
              if (connection === originator) {
                debug("[%s] Muting event '%s' notification for this connection since it originated here.", connection.remoteAddress, aid + "." + iid);
                continue;
              }
              connection.sendEvent(aid, iid, value, immediateDelivery);
            }
          } catch (e_3_1) {
            e_3 = { error: e_3_1 };
          } finally {
            try {
              if (_c && !_c.done && (_a = _b.return)) _a.call(_b);
            } finally {
              if (e_3) throw e_3.error;
            }
          }
        };
        EventedHTTPServer2.prototype.onConnection = function(socket) {
          var _this = this;
          var connection = new HAPConnection(this, socket);
          connection.on("request", function(request, response) {
            _this.emit("request", connection, request, response);
          });
          connection.on("authenticated", this.handleConnectionAuthenticated.bind(this, connection));
          connection.on("closed", this.handleConnectionClose.bind(this, connection));
          this.connections.add(connection);
          debug("[%s] New connection from client on interface %s (%s)", connection.remoteAddress, connection.networkInterface, connection.localAddress);
          this.emit("connection-opened", connection);
          if (this.connections.size >= EventedHTTPServer2.CONNECTION_TIMEOUT_LIMIT && !this.connectionIdleTimeout) {
            this.scheduleNextConnectionIdleTimeout();
          }
        };
        EventedHTTPServer2.prototype.handleConnectionAuthenticated = function(connection, username) {
          var connections = this.connectionsByUsername.get(username);
          if (!connections) {
            this.connectionsByUsername.set(username, [connection]);
          } else if (!connections.includes(connection)) {
            connections.push(connection);
          }
        };
        EventedHTTPServer2.prototype.handleConnectionClose = function(connection) {
          this.emit("connection-closed", connection);
          this.connections.delete(connection);
          if (connection.username) {
            var connections = this.connectionsByUsername.get(connection.username);
            if (connections) {
              var index = connections.indexOf(connection);
              if (index !== -1) {
                connections.splice(index, 1);
              }
              if (connections.length === 0) {
                this.connectionsByUsername.delete(connection.username);
              }
            }
          }
        };
        EventedHTTPServer2.destroyExistingConnectionsAfterUnpair = function(initiator, username) {
          var e_4, _a;
          var connections = initiator.server.connectionsByUsername.get(username);
          if (connections) {
            try {
              for (var connections_1 = tslib_1.__values(connections), connections_1_1 = connections_1.next(); !connections_1_1.done; connections_1_1 = connections_1.next()) {
                var connection = connections_1_1.value;
                connection.closeConnectionAsOfUnpair(initiator);
              }
            } catch (e_4_1) {
              e_4 = { error: e_4_1 };
            } finally {
              try {
                if (connections_1_1 && !connections_1_1.done && (_a = connections_1.return)) _a.call(connections_1);
              } finally {
                if (e_4) throw e_4.error;
              }
            }
          }
        };
        EventedHTTPServer2.CONNECTION_TIMEOUT_LIMIT = 16;
        EventedHTTPServer2.MAX_CONNECTION_IDLE_TIME = 60 * 60 * 1e3;
        return EventedHTTPServer2;
      })(events_1.EventEmitter)
    );
    exports2.EventedHTTPServer = EventedHTTPServer;
    var HAPConnectionState;
    (function(HAPConnectionState2) {
      HAPConnectionState2[HAPConnectionState2["CONNECTING"] = 0] = "CONNECTING";
      HAPConnectionState2[HAPConnectionState2["FULLY_SET_UP"] = 1] = "FULLY_SET_UP";
      HAPConnectionState2[HAPConnectionState2["AUTHENTICATED"] = 2] = "AUTHENTICATED";
      HAPConnectionState2[HAPConnectionState2["TO_BE_TEARED_DOWN"] = 3] = "TO_BE_TEARED_DOWN";
      HAPConnectionState2[HAPConnectionState2["CLOSING"] = 4] = "CLOSING";
      HAPConnectionState2[HAPConnectionState2["CLOSED"] = 5] = "CLOSED";
    })(HAPConnectionState || (exports2.HAPConnectionState = HAPConnectionState = {}));
    var HAPConnectionEvent;
    (function(HAPConnectionEvent2) {
      HAPConnectionEvent2["REQUEST"] = "request";
      HAPConnectionEvent2["AUTHENTICATED"] = "authenticated";
      HAPConnectionEvent2["CLOSED"] = "closed";
    })(HAPConnectionEvent || (exports2.HAPConnectionEvent = HAPConnectionEvent = {}));
    var HAPConnection = (
      /** @class */
      (function(_super) {
        tslib_1.__extends(HAPConnection2, _super);
        function HAPConnection2(server, clientSocket) {
          var _this = _super.call(this) || this;
          _this.state = 0;
          _this.lastSocketOperation = (/* @__PURE__ */ new Date()).getTime();
          _this.pendingClientSocketData = Buffer.alloc(0);
          _this.handlingRequest = false;
          _this.registeredEvents = /* @__PURE__ */ new Set();
          _this.queuedEvents = [];
          _this.eventsQueuedForImmediateDelivery = false;
          _this.server = server;
          _this.sessionID = uuid.generate(clientSocket.remoteAddress + ":" + clientSocket.remotePort);
          _this.localAddress = clientSocket.localAddress;
          _this.remoteAddress = clientSocket.remoteAddress;
          _this.remotePort = clientSocket.remotePort;
          _this.networkInterface = HAPConnection2.getLocalNetworkInterface(clientSocket);
          _this.tcpSocket = clientSocket;
          _this.tcpSocket.on("data", _this.onTCPSocketData.bind(_this));
          _this.tcpSocket.on("close", _this.onTCPSocketClose.bind(_this));
          _this.tcpSocket.on("error", _this.onTCPSocketError.bind(_this));
          _this.tcpSocket.setNoDelay(true);
          _this.internalHttpServer = http_1.default.createServer();
          _this.internalHttpServer.timeout = 0;
          _this.internalHttpServer.keepAliveTimeout = 0;
          _this.internalHttpServer.on("listening", _this.onHttpServerListening.bind(_this));
          _this.internalHttpServer.on("request", _this.handleHttpServerRequest.bind(_this));
          _this.internalHttpServer.on("error", _this.onHttpServerError.bind(_this));
          _this.internalHttpServer.listen(0, _this.internalHttpServerAddress = (0, net_utils_1.getOSLoopbackAddressIfAvailable)());
          return _this;
        }
        HAPConnection2.prototype.debugListenerRegistration = function(event, registration, beforeCount) {
          if (registration === void 0) {
            registration = true;
          }
          if (beforeCount === void 0) {
            beforeCount = -1;
          }
          var stackTrace = new Error().stack.split("\n")[3];
          var eventCount = this.listeners(event).length;
          var tabs1 = event === "authenticated" ? "	" : "		";
          var tabs2 = !registration ? "	" : "		";
          debugEvents("[".concat(this.remoteAddress, "] ").concat(registration ? "Registered" : "Unregistered", " event '").concat(String(event).toUpperCase(), "' ").concat(tabs1, "(total: ").concat(eventCount).concat(!registration ? " Before: " + beforeCount : "", ") ").concat(tabs2).concat(stackTrace));
        };
        HAPConnection2.prototype.on = function(event, listener) {
          var result = _super.prototype.on.call(this, event, listener);
          this.debugListenerRegistration(event);
          return result;
        };
        HAPConnection2.prototype.addListener = function(event, listener) {
          var result = _super.prototype.addListener.call(this, event, listener);
          this.debugListenerRegistration(event);
          return result;
        };
        HAPConnection2.prototype.removeListener = function(event, listener) {
          var beforeCount = this.listeners(event).length;
          var result = _super.prototype.removeListener.call(this, event, listener);
          this.debugListenerRegistration(event, false, beforeCount);
          return result;
        };
        HAPConnection2.prototype.off = function(event, listener) {
          var result = _super.prototype.off.call(this, event, listener);
          var beforeCount = this.listeners(event).length;
          this.debugListenerRegistration(event, false, beforeCount);
          return result;
        };
        HAPConnection2.prototype.connectionAuthenticated = function(username) {
          this.state = 2;
          this.username = username;
          this.emit("authenticated", username);
        };
        HAPConnection2.prototype.isAuthenticated = function() {
          return this.state === 2;
        };
        HAPConnection2.prototype.close = function() {
          if (this.state >= 4) {
            return;
          }
          this.state = 4;
          this.tcpSocket.destroy();
        };
        HAPConnection2.prototype.closeConnectionAsOfUnpair = function(initiator) {
          if (this === initiator) {
            this.state = 3;
          } else {
            this.close();
          }
        };
        HAPConnection2.prototype.sendEvent = function(aid, iid, value, immediateDelivery) {
          (0, assert_1.default)(aid != null, "HAPConnection.sendEvent: aid must be defined!");
          (0, assert_1.default)(iid != null, "HAPConnection.sendEvent: iid must be defined!");
          var eventName = aid + "." + iid;
          if (!this.registeredEvents.has(eventName)) {
            return;
          }
          var event = {
            aid,
            iid,
            value
          };
          if (immediateDelivery) {
            this.queuedEvents.push(event);
            this.eventsQueuedForImmediateDelivery = true;
            if (this.eventsTimer) {
              clearTimeout(this.eventsTimer);
              this.eventsTimer = void 0;
            }
            this.handleEventsTimeout();
            return;
          }
          for (var i = this.queuedEvents.length - 1; i >= 0; i--) {
            var queuedEvent = this.queuedEvents[i];
            if (queuedEvent.aid === aid && queuedEvent.iid === iid) {
              if (queuedEvent.value === value) {
                return;
              }
              break;
            }
          }
          this.queuedEvents.push(event);
          if (!this.eventsTimer) {
            this.eventsTimer = setTimeout(this.handleEventsTimeout.bind(this), 250);
            this.eventsTimer.unref();
          }
        };
        HAPConnection2.prototype.handleEventsTimeout = function() {
          this.eventsTimer = void 0;
          if (this.state > 2) {
            return;
          }
          this.writeQueuedEventNotifications();
        };
        HAPConnection2.prototype.writeQueuedEventNotifications = function() {
          var e_5, _a;
          if (this.queuedEvents.length === 0 || this.handlingRequest) {
            return;
          }
          if (this.eventsTimer) {
            clearTimeout(this.eventsTimer);
            this.eventsTimer = void 0;
          }
          var eventData = {
            characteristics: []
          };
          try {
            for (var _b = tslib_1.__values(this.queuedEvents), _c = _b.next(); !_c.done; _c = _b.next()) {
              var queuedEvent = _c.value;
              if (!this.registeredEvents.has(queuedEvent.aid + "." + queuedEvent.iid)) {
                continue;
              }
              eventData.characteristics.push(queuedEvent);
            }
          } catch (e_5_1) {
            e_5 = { error: e_5_1 };
          } finally {
            try {
              if (_c && !_c.done && (_a = _b.return)) _a.call(_b);
            } finally {
              if (e_5) throw e_5.error;
            }
          }
          this.queuedEvents.splice(0, this.queuedEvents.length);
          this.eventsQueuedForImmediateDelivery = false;
          this.writeEventNotification(eventData);
        };
        HAPConnection2.prototype.writeEventNotification = function(notification) {
          debugCon("[%s] Sending HAP event notifications %o", this.remoteAddress, notification.characteristics);
          (0, assert_1.default)(!this.handlingRequest, "Can't write event notifications while handling a request!");
          notification.characteristics.reverse();
          var dataBuffer = Buffer.from(JSON.stringify(notification), "utf8");
          var header = Buffer.from("EVENT/1.0 200 OK\r\nContent-Type: application/hap+json\r\nContent-Length: " + dataBuffer.length + "\r\n\r\n", "utf8");
          var buffer = Buffer.concat([header, dataBuffer]);
          this.tcpSocket.write(this.encrypt(buffer), this.handleTCPSocketWriteFulfilled.bind(this));
        };
        HAPConnection2.prototype.enableEventNotifications = function(aid, iid) {
          this.registeredEvents.add(aid + "." + iid);
        };
        HAPConnection2.prototype.disableEventNotifications = function(aid, iid) {
          this.registeredEvents.delete(aid + "." + iid);
        };
        HAPConnection2.prototype.hasEventNotifications = function(aid, iid) {
          return this.registeredEvents.has(aid + "." + iid);
        };
        HAPConnection2.prototype.getRegisteredEvents = function() {
          return this.registeredEvents;
        };
        HAPConnection2.prototype.clearRegisteredEvents = function() {
          this.registeredEvents.clear();
        };
        HAPConnection2.prototype.encrypt = function(data) {
          if (this.encryption && this.encryption.accessoryToControllerKey.length > 0 && this.encryption.controllerToAccessoryCount > 0) {
            return hapCrypto.layerEncrypt(data, this.encryption);
          }
          return data;
        };
        HAPConnection2.prototype.decrypt = function(data) {
          if (this.encryption && this.encryption.controllerToAccessoryKey.length > 0) {
            return hapCrypto.layerDecrypt(data, this.encryption);
          }
          return data;
        };
        HAPConnection2.prototype.onHttpServerListening = function() {
          var _this = this;
          var addressInfo = this.internalHttpServer.address();
          var addressString = addressInfo.family === "IPv6" ? "[".concat(addressInfo.address, "]") : addressInfo.address;
          this.internalHttpServerPort = addressInfo.port;
          debugCon("[%s] Internal HTTP server listening on %s:%s", this.remoteAddress, addressString, addressInfo.port);
          this.internalHttpServer.on("close", this.onHttpServerClose.bind(this));
          this.httpSocket = net_1.default.createConnection(this.internalHttpServerPort, this.internalHttpServerAddress);
          this.httpSocket.setNoDelay(true);
          this.httpSocket.on("data", this.handleHttpServerResponse.bind(this));
          this.httpSocket.on("error", this.onHttpSocketError.bind(this));
          this.httpSocket.on("close", this.onHttpSocketClose.bind(this));
          this.httpSocket.on("connect", function() {
            _this.state = 1;
            debugCon("[%s] Internal HTTP socket connected. HAPConnection now fully set up!", _this.remoteAddress);
            if (_this.pendingClientSocketData && _this.pendingClientSocketData.length > 0) {
              _this.httpSocket.write(_this.pendingClientSocketData);
            }
            _this.pendingClientSocketData = void 0;
          });
        };
        HAPConnection2.prototype.onTCPSocketData = function(data) {
          if (this.state > 2) {
            return;
          }
          this.handlingRequest = true;
          this.lastSocketOperation = (/* @__PURE__ */ new Date()).getTime();
          try {
            data = this.decrypt(data);
          } catch (error) {
            debugCon("[%s] Error occurred trying to decrypt incoming packet: %s", this.remoteAddress, error.message);
            this.close();
            return;
          }
          if (this.state < 1) {
            this.pendingClientSocketData = Buffer.concat([this.pendingClientSocketData, data]);
          } else {
            this.httpSocket.write(data);
          }
        };
        HAPConnection2.prototype.handleHttpServerRequest = function(request, response) {
          if (this.state > 2) {
            return;
          }
          debugCon("[%s] HTTP request: %s", this.remoteAddress, request.url);
          request.socket.setNoDelay(true);
          this.emit("request", request, response);
        };
        HAPConnection2.prototype.handleHttpServerResponse = function(data) {
          var _this = this;
          data = this.encrypt(data);
          this.tcpSocket.write(data, this.handleTCPSocketWriteFulfilled.bind(this));
          debugCon("[%s] HTTP Response is finished", this.remoteAddress);
          this.handlingRequest = false;
          if (this.state === 3) {
            setTimeout(function() {
              return _this.close();
            }, 10);
          } else if (this.state < 3) {
            if (!this.eventsTimer || this.eventsQueuedForImmediateDelivery) {
              this.writeQueuedEventNotifications();
            }
          }
        };
        HAPConnection2.prototype.handleTCPSocketWriteFulfilled = function() {
          this.lastSocketOperation = (/* @__PURE__ */ new Date()).getTime();
        };
        HAPConnection2.prototype.onTCPSocketError = function(err) {
          debugCon("[%s] Client connection error: %s", this.remoteAddress, err.message);
        };
        HAPConnection2.prototype.onTCPSocketClose = function() {
          this.state = 5;
          debugCon("[%s] Client connection closed", this.remoteAddress);
          if (this.httpSocket) {
            this.httpSocket.destroy();
          }
          this.internalHttpServer.close();
          this.emit(
            "closed"
            /* HAPConnectionEvent.CLOSED */
          );
          this.removeAllListeners();
        };
        HAPConnection2.prototype.onHttpServerError = function(err) {
          debugCon("[%s] HTTP server error: %s", this.remoteAddress, err.message);
          if (err.code === "EADDRINUSE") {
            this.internalHttpServerPort = void 0;
            this.internalHttpServer.close();
            this.internalHttpServer.listen(0, this.internalHttpServerAddress = (0, net_utils_1.getOSLoopbackAddressIfAvailable)());
          }
        };
        HAPConnection2.prototype.onHttpServerClose = function() {
          debugCon("[%s] HTTP server was closed", this.remoteAddress);
          this.close();
        };
        HAPConnection2.prototype.onHttpSocketError = function(err) {
          debugCon("[%s] HTTP connection error: ", this.remoteAddress, err.message);
        };
        HAPConnection2.prototype.onHttpSocketClose = function() {
          debugCon("[%s] HTTP connection was closed", this.remoteAddress);
          this.internalHttpServer.close();
        };
        HAPConnection2.prototype.getLocalAddress = function(ipVersion) {
          var e_6, _a;
          var interfaceDetails = os_1.default.networkInterfaces()[this.networkInterface];
          if (!interfaceDetails) {
            throw new Error("Could not find " + ipVersion + " address for interface " + this.networkInterface);
          }
          if (ipVersion === "ipv4") {
            var ipv4Info = interfaceDetails.find(function(info) {
              return info.family === "IPv4";
            });
            if (ipv4Info) {
              return ipv4Info.address;
            }
            throw new Error("Could not find " + ipVersion + " address for interface " + this.networkInterface + ".");
          }
          var localUniqueAddress;
          try {
            for (var _b = tslib_1.__values(interfaceDetails.filter(function(entry) {
              return entry.family === "IPv6";
            })), _c = _b.next(); !_c.done; _c = _b.next()) {
              var v6entry = _c.value;
              if (!v6entry.scopeid) {
                return v6entry.address;
              }
              localUniqueAddress !== null && localUniqueAddress !== void 0 ? localUniqueAddress : localUniqueAddress = v6entry.address;
            }
          } catch (e_6_1) {
            e_6 = { error: e_6_1 };
          } finally {
            try {
              if (_c && !_c.done && (_a = _b.return)) _a.call(_b);
            } finally {
              if (e_6) throw e_6.error;
            }
          }
          if (localUniqueAddress) {
            return localUniqueAddress;
          }
          throw new Error("Could not find " + ipVersion + " address for interface " + this.networkInterface);
        };
        HAPConnection2.getLocalNetworkInterface = function(socket) {
          var e_7, _a, e_8, _b;
          var localAddress = socket.localAddress;
          var interfaces = os_1.default.networkInterfaces();
          var defaultInterface = function() {
            var _a2, _b2;
            return (_b2 = (_a2 = Object.entries(interfaces).find(function(_a3) {
              var _b3 = tslib_1.__read(_a3, 2), addresses2 = _b3[1];
              return addresses2 === null || addresses2 === void 0 ? void 0 : addresses2.some(function(address) {
                return !address.internal;
              });
            })) === null || _a2 === void 0 ? void 0 : _a2[0]) !== null && _b2 !== void 0 ? _b2 : "unknown";
          };
          if (!localAddress) {
            return defaultInterface();
          }
          localAddress = localAddress.replace(/^::ffff:/i, "");
          if (/^::(?:\d{1,3}\.){3}\d{1,3}$/.test(localAddress)) {
            localAddress = localAddress.replace(/^::/, "");
          }
          localAddress = localAddress.split("%")[0];
          try {
            for (var _c = tslib_1.__values(Object.entries(interfaces)), _d = _c.next(); !_d.done; _d = _c.next()) {
              var _e = tslib_1.__read(_d.value, 2), name = _e[0], addresses = _e[1];
              if (addresses === null || addresses === void 0 ? void 0 : addresses.some(function(_a2) {
                var address = _a2.address;
                return address === localAddress;
              })) {
                return name;
              }
            }
          } catch (e_7_1) {
            e_7 = { error: e_7_1 };
          } finally {
            try {
              if (_d && !_d.done && (_a = _c.return)) _a.call(_c);
            } finally {
              if (e_7) throw e_7.error;
            }
          }
          var family = net_1.default.isIPv4(localAddress) ? "IPv4" : "IPv6";
          try {
            for (var _f = tslib_1.__values(Object.entries(interfaces)), _g = _f.next(); !_g.done; _g = _f.next()) {
              var _h = tslib_1.__read(_g.value, 2), name = _h[0], addresses = _h[1];
              if (addresses === null || addresses === void 0 ? void 0 : addresses.some(function(entry) {
                return entry.family === family && (0, domain_formatter_1.getNetAddress)(localAddress, entry.netmask) === (0, domain_formatter_1.getNetAddress)(entry.address, entry.netmask);
              })) {
                return name;
              }
            }
          } catch (e_8_1) {
            e_8 = { error: e_8_1 };
          } finally {
            try {
              if (_g && !_g.done && (_b = _f.return)) _b.call(_f);
            } finally {
              if (e_8) throw e_8.error;
            }
          }
          console.log("WARNING: unable to determine which interface to use for socket coming from " + socket.remoteAddress + ":" + socket.remotePort + " to " + socket.localAddress + ".");
          return defaultInterface();
        };
        return HAPConnection2;
      })(events_1.EventEmitter)
    );
    exports2.HAPConnection = HAPConnection;
  }
});

// node_modules/hap-nodejs/dist/lib/util/once.js
var require_once = __commonJS({
  "node_modules/hap-nodejs/dist/lib/util/once.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: true });
    exports2.once = once;
    var tslib_1 = (init_tslib_es6(), __toCommonJS(tslib_es6_exports));
    function once(func) {
      var called = false;
      return (function() {
        var args = [];
        for (var _i = 0; _i < arguments.length; _i++) {
          args[_i] = arguments[_i];
        }
        if (called) {
          throw new Error("This callback function has already been called by someone else; it can only be called one time.");
        } else {
          called = true;
          return func.apply(void 0, tslib_1.__spreadArray([], tslib_1.__read(args), false));
        }
      });
    }
  }
});

// node_modules/hap-nodejs/dist/lib/util/tlv.js
var require_tlv = __commonJS({
  "node_modules/hap-nodejs/dist/lib/util/tlv.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: true });
    exports2.encode = encode;
    exports2.decode = decode;
    exports2.decodeWithLists = decodeWithLists;
    exports2.decodeList = decodeList;
    exports2.writeUInt64 = writeUInt64;
    exports2.readUInt64 = readUInt64;
    exports2.readUInt64LE = readUInt64LE;
    exports2.readUInt64BE = readUInt64BE;
    exports2.writeUInt32 = writeUInt32;
    exports2.readUInt32 = readUInt32;
    exports2.writeFloat32LE = writeFloat32LE;
    exports2.writeUInt16 = writeUInt16;
    exports2.readUInt16 = readUInt16;
    exports2.readVariableUIntLE = readVariableUIntLE;
    exports2.writeVariableUIntLE = writeVariableUIntLE;
    var tslib_1 = (init_tslib_es6(), __toCommonJS(tslib_es6_exports));
    var assert_1 = tslib_1.__importDefault(require("assert"));
    var hapCrypto = tslib_1.__importStar(require_hapCrypto());
    var EMPTY_TLV_TYPE = 0;
    function encode(type, data) {
      var e_1, _a;
      var args = [];
      for (var _i = 2; _i < arguments.length; _i++) {
        args[_i - 2] = arguments[_i];
      }
      var encodedTLVBuffers = [];
      if (typeof data === "number") {
        data = Buffer.from([data]);
      } else if (typeof data === "string") {
        data = Buffer.from(data);
      }
      if (Array.isArray(data)) {
        var first = true;
        try {
          for (var data_1 = tslib_1.__values(data), data_1_1 = data_1.next(); !data_1_1.done; data_1_1 = data_1.next()) {
            var entry = data_1_1.value;
            if (!first) {
              encodedTLVBuffers.push(Buffer.from([EMPTY_TLV_TYPE, 0]));
            }
            first = false;
            encodedTLVBuffers.push(encode(type, entry));
          }
        } catch (e_1_1) {
          e_1 = { error: e_1_1 };
        } finally {
          try {
            if (data_1_1 && !data_1_1.done && (_a = data_1.return)) _a.call(data_1);
          } finally {
            if (e_1) throw e_1.error;
          }
        }
        if (first) {
          encodedTLVBuffers.push(Buffer.from([type, 0]));
        }
      } else if (data.length <= 255) {
        encodedTLVBuffers.push(Buffer.concat([Buffer.from([type, data.length]), data]));
      } else {
        var leftBytes = data.length;
        var currentIndex = 0;
        for (; leftBytes > 0; ) {
          if (leftBytes >= 255) {
            encodedTLVBuffers.push(Buffer.concat([Buffer.from([type, 255]), data.slice(currentIndex, currentIndex + 255)]));
            leftBytes -= 255;
            currentIndex += 255;
          } else {
            encodedTLVBuffers.push(Buffer.concat([Buffer.from([type, leftBytes]), data.slice(currentIndex)]));
            leftBytes -= leftBytes;
          }
        }
      }
      if (args.length >= 2) {
        var _b = tslib_1.__read(args), nextType = _b[0], nextData = _b[1], nextArgs = _b.slice(2);
        var remainingTLVBuffer = encode.apply(void 0, tslib_1.__spreadArray([nextType, nextData], tslib_1.__read(nextArgs), false));
        encodedTLVBuffers.push(remainingTLVBuffer);
      }
      return Buffer.concat(encodedTLVBuffers);
    }
    function decode(buffer) {
      (0, assert_1.default)(buffer instanceof Buffer, "Illegal argument. tlv.decode() expects Buffer type!");
      var objects = {};
      var leftLength = buffer.length;
      var currentIndex = 0;
      for (; leftLength > 0; ) {
        var type = buffer[currentIndex];
        var length = buffer[currentIndex + 1];
        currentIndex += 2;
        leftLength -= 2;
        var data = buffer.slice(currentIndex, currentIndex + length);
        if (objects[type]) {
          objects[type] = Buffer.concat([objects[type], data]);
        } else {
          objects[type] = data;
        }
        currentIndex += length;
        leftLength -= length;
      }
      return objects;
    }
    function decodeWithLists(buffer) {
      var result = {};
      var leftBytes = buffer.length;
      var readIndex = 0;
      var lastType = -1;
      var lastLength = -1;
      var lastItemWasDelimiter = false;
      for (; leftBytes > 0; ) {
        var type = buffer.readUInt8(readIndex++);
        var length = buffer.readUInt8(readIndex++);
        leftBytes -= 2;
        var data = buffer.slice(readIndex, readIndex + length);
        readIndex += length;
        leftBytes -= length;
        if (type === 0 && length === 0) {
          lastItemWasDelimiter = true;
          continue;
        }
        var existing = result[type];
        if (existing) {
          if (lastItemWasDelimiter && lastType === type) {
            if (Array.isArray(existing)) {
              existing.push(data);
            } else {
              result[type] = [existing, data];
            }
          } else if (lastType === type && lastLength === 255) {
            if (Array.isArray(existing)) {
              var last = existing[existing.length - 1];
              existing[existing.length - 1] = Buffer.concat([last, data]);
            } else {
              result[type] = Buffer.concat([existing, data]);
            }
          } else {
            throw new Error("Found duplicated tlv entry with type ".concat(type, " and length ").concat(length, " ") + "(lastItemWasDelimiter: ".concat(lastItemWasDelimiter, ", lastType: ").concat(lastType, ", lastLength: ").concat(lastLength, ")"));
          }
        } else {
          result[type] = data;
        }
        lastType = type;
        lastLength = length;
        lastItemWasDelimiter = false;
      }
      return result;
    }
    function decodeList(data, entryStartId) {
      var objectsList = [];
      var leftLength = data.length;
      var currentIndex = 0;
      var objects = void 0;
      for (; leftLength > 0; ) {
        var type = data[currentIndex];
        var length = data[currentIndex + 1];
        var value = data.slice(currentIndex + 2, currentIndex + 2 + length);
        if (type === entryStartId) {
          if (objects !== void 0) {
            objectsList.push(objects);
          }
          objects = {};
        }
        if (objects === void 0) {
          throw new Error("Error parsing tlv list: Encountered uninitialized storage object");
        }
        if (objects[type]) {
          objects[type] = Buffer.concat([objects[type], value]);
        } else {
          objects[type] = value;
        }
        currentIndex += 2 + length;
        leftLength -= 2 + length;
      }
      if (objects !== void 0) {
        objectsList.push(objects);
      }
      return objectsList;
    }
    function writeUInt64(value) {
      var float64 = new Float64Array(1);
      float64[0] = value;
      var buffer = Buffer.alloc(float64.buffer.byteLength);
      var view = new Uint8Array(float64.buffer);
      for (var i = 0; i < buffer.length; i++) {
        buffer[i] = view[i];
      }
      return buffer;
    }
    function readUInt64(buffer) {
      var float64 = new Float64Array(buffer);
      return float64[0];
    }
    function readUInt64LE(buffer, offset) {
      if (offset === void 0) {
        offset = 0;
      }
      var low = buffer.readUInt32LE(offset);
      return buffer.readUInt32LE(offset + 4) * 4294967296 + low;
    }
    function readUInt64BE(buffer, offset) {
      if (offset === void 0) {
        offset = 0;
      }
      return readUInt64LE(buffer, offset);
    }
    function writeUInt32(value) {
      var buffer = Buffer.alloc(4);
      buffer.writeUInt32LE(value, 0);
      return buffer;
    }
    function readUInt32(buffer) {
      return buffer.readUInt32LE(0);
    }
    function writeFloat32LE(value) {
      var buffer = Buffer.alloc(4);
      buffer.writeFloatLE(value, 0);
      return buffer;
    }
    function writeUInt16(value) {
      var buffer = Buffer.alloc(2);
      buffer.writeUInt16LE(value, 0);
      return buffer;
    }
    function readUInt16(buffer) {
      return buffer.readUInt16LE(0);
    }
    function readVariableUIntLE(buffer, offset) {
      if (offset === void 0) {
        offset = 0;
      }
      (0, assert_1.default)(offset === 0, "Can't define a offset different than 0!");
      switch (buffer.length) {
        case 1:
          return buffer.readUInt8(offset);
        case 2:
          return buffer.readUInt16LE(offset);
        case 4:
          return buffer.readUInt32LE(offset);
        case 8:
          return readUInt64LE(buffer, offset);
        default:
          throw new Error("Can't read uint LE with length " + buffer.length);
      }
    }
    function writeVariableUIntLE(number, offset) {
      if (offset === void 0) {
        offset = 0;
      }
      (0, assert_1.default)(number >= 0, "Can't encode a negative integer as unsigned integer");
      (0, assert_1.default)(offset === 0, "Can't define a offset different than 0!");
      if (number <= 255) {
        var buffer = Buffer.alloc(1);
        buffer.writeUInt8(number, offset);
        return buffer;
      } else if (number <= 65535) {
        return writeUInt16(number);
      } else if (number <= 4294967295) {
        return writeUInt32(number);
      } else {
        var buffer = Buffer.alloc(8);
        hapCrypto.writeUInt64LE(number, buffer, offset);
        return buffer;
      }
    }
  }
});

// node_modules/hap-nodejs/dist/lib/HAPServer.js
var require_HAPServer = __commonJS({
  "node_modules/hap-nodejs/dist/lib/HAPServer.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: true });
    exports2.HAPServer = exports2.HAPServerEventTypes = exports2.HAPPairingHTTPCode = exports2.HAPHTTPCode = exports2.Status = exports2.Codes = exports2.HAPStatus = exports2.TLVErrorCode = void 0;
    exports2.IsKnownHAPStatusError = IsKnownHAPStatusError;
    var tslib_1 = (init_tslib_es6(), __toCommonJS(tslib_es6_exports));
    var crypto_1 = tslib_1.__importDefault(require("crypto"));
    var debug_1 = tslib_1.__importDefault(require_src());
    var events_1 = require("events");
    var fast_srp_hap_1 = require_srp();
    var tweetnacl_1 = tslib_1.__importDefault(require_nacl_fast());
    var url_1 = require("url");
    var internal_types_1 = require_internal_types();
    var eventedhttp_1 = require_eventedhttp();
    var hapCrypto = tslib_1.__importStar(require_hapCrypto());
    var once_1 = require_once();
    var tlv = tslib_1.__importStar(require_tlv());
    var debug = (0, debug_1.default)("HAP-NodeJS:HAPServer");
    var TLVErrorCode2;
    (function(TLVErrorCode3) {
      TLVErrorCode3[TLVErrorCode3["UNKNOWN"] = 1] = "UNKNOWN";
      TLVErrorCode3[TLVErrorCode3["INVALID_REQUEST"] = 2] = "INVALID_REQUEST";
      TLVErrorCode3[TLVErrorCode3["AUTHENTICATION"] = 2] = "AUTHENTICATION";
      TLVErrorCode3[TLVErrorCode3["BACKOFF"] = 3] = "BACKOFF";
      TLVErrorCode3[TLVErrorCode3["MAX_PEERS"] = 4] = "MAX_PEERS";
      TLVErrorCode3[TLVErrorCode3["MAX_TRIES"] = 5] = "MAX_TRIES";
      TLVErrorCode3[TLVErrorCode3["UNAVAILABLE"] = 6] = "UNAVAILABLE";
      TLVErrorCode3[TLVErrorCode3["BUSY"] = 7] = "BUSY";
    })(TLVErrorCode2 || (exports2.TLVErrorCode = TLVErrorCode2 = {}));
    var HAPStatus2;
    (function(HAPStatus3) {
      HAPStatus3[HAPStatus3["SUCCESS"] = 0] = "SUCCESS";
      HAPStatus3[HAPStatus3["INSUFFICIENT_PRIVILEGES"] = -70401] = "INSUFFICIENT_PRIVILEGES";
      HAPStatus3[HAPStatus3["SERVICE_COMMUNICATION_FAILURE"] = -70402] = "SERVICE_COMMUNICATION_FAILURE";
      HAPStatus3[HAPStatus3["RESOURCE_BUSY"] = -70403] = "RESOURCE_BUSY";
      HAPStatus3[HAPStatus3["READ_ONLY_CHARACTERISTIC"] = -70404] = "READ_ONLY_CHARACTERISTIC";
      HAPStatus3[HAPStatus3["WRITE_ONLY_CHARACTERISTIC"] = -70405] = "WRITE_ONLY_CHARACTERISTIC";
      HAPStatus3[HAPStatus3["NOTIFICATION_NOT_SUPPORTED"] = -70406] = "NOTIFICATION_NOT_SUPPORTED";
      HAPStatus3[HAPStatus3["OUT_OF_RESOURCE"] = -70407] = "OUT_OF_RESOURCE";
      HAPStatus3[HAPStatus3["OPERATION_TIMED_OUT"] = -70408] = "OPERATION_TIMED_OUT";
      HAPStatus3[HAPStatus3["RESOURCE_DOES_NOT_EXIST"] = -70409] = "RESOURCE_DOES_NOT_EXIST";
      HAPStatus3[HAPStatus3["INVALID_VALUE_IN_REQUEST"] = -70410] = "INVALID_VALUE_IN_REQUEST";
      HAPStatus3[HAPStatus3["INSUFFICIENT_AUTHORIZATION"] = -70411] = "INSUFFICIENT_AUTHORIZATION";
      HAPStatus3[HAPStatus3["NOT_ALLOWED_IN_CURRENT_STATE"] = -70412] = "NOT_ALLOWED_IN_CURRENT_STATE";
    })(HAPStatus2 || (exports2.HAPStatus = HAPStatus2 = {}));
    function IsKnownHAPStatusError(status) {
      return (
        // Lower bound (most negative error code)
        status >= -70412 && // Upper bound (negative error code closest to zero)
        status <= -70401
      );
    }
    exports2.Codes = TLVErrorCode2;
    exports2.Status = HAPStatus2;
    var HAPHTTPCode;
    (function(HAPHTTPCode2) {
      HAPHTTPCode2[HAPHTTPCode2["OK"] = 200] = "OK";
      HAPHTTPCode2[HAPHTTPCode2["NO_CONTENT"] = 204] = "NO_CONTENT";
      HAPHTTPCode2[HAPHTTPCode2["MULTI_STATUS"] = 207] = "MULTI_STATUS";
      HAPHTTPCode2[HAPHTTPCode2["BAD_REQUEST"] = 400] = "BAD_REQUEST";
      HAPHTTPCode2[HAPHTTPCode2["NOT_FOUND"] = 404] = "NOT_FOUND";
      HAPHTTPCode2[HAPHTTPCode2["UNPROCESSABLE_ENTITY"] = 422] = "UNPROCESSABLE_ENTITY";
      HAPHTTPCode2[HAPHTTPCode2["INTERNAL_SERVER_ERROR"] = 500] = "INTERNAL_SERVER_ERROR";
      HAPHTTPCode2[HAPHTTPCode2["SERVICE_UNAVAILABLE"] = 503] = "SERVICE_UNAVAILABLE";
    })(HAPHTTPCode || (exports2.HAPHTTPCode = HAPHTTPCode = {}));
    var HAPPairingHTTPCode;
    (function(HAPPairingHTTPCode2) {
      HAPPairingHTTPCode2[HAPPairingHTTPCode2["OK"] = 200] = "OK";
      HAPPairingHTTPCode2[HAPPairingHTTPCode2["BAD_REQUEST"] = 400] = "BAD_REQUEST";
      HAPPairingHTTPCode2[HAPPairingHTTPCode2["METHOD_NOT_ALLOWED"] = 405] = "METHOD_NOT_ALLOWED";
      HAPPairingHTTPCode2[HAPPairingHTTPCode2["TOO_MANY_REQUESTS"] = 429] = "TOO_MANY_REQUESTS";
      HAPPairingHTTPCode2[HAPPairingHTTPCode2["CONNECTION_AUTHORIZATION_REQUIRED"] = 470] = "CONNECTION_AUTHORIZATION_REQUIRED";
      HAPPairingHTTPCode2[HAPPairingHTTPCode2["INTERNAL_SERVER_ERROR"] = 500] = "INTERNAL_SERVER_ERROR";
    })(HAPPairingHTTPCode || (exports2.HAPPairingHTTPCode = HAPPairingHTTPCode = {}));
    var HAPServerEventTypes;
    (function(HAPServerEventTypes2) {
      HAPServerEventTypes2["LISTENING"] = "listening";
      HAPServerEventTypes2["IDENTIFY"] = "identify";
      HAPServerEventTypes2["ADD_PAIRING"] = "add-pairing";
      HAPServerEventTypes2["REMOVE_PAIRING"] = "remove-pairing";
      HAPServerEventTypes2["LIST_PAIRINGS"] = "list-pairings";
      HAPServerEventTypes2["PAIR"] = "pair";
      HAPServerEventTypes2["ACCESSORIES"] = "accessories";
      HAPServerEventTypes2["GET_CHARACTERISTICS"] = "get-characteristics";
      HAPServerEventTypes2["SET_CHARACTERISTICS"] = "set-characteristics";
      HAPServerEventTypes2["REQUEST_RESOURCE"] = "request-resource";
      HAPServerEventTypes2["CONNECTION_CLOSED"] = "connection-closed";
    })(HAPServerEventTypes || (exports2.HAPServerEventTypes = HAPServerEventTypes = {}));
    var HAPServer2 = (
      /** @class */
      (function(_super) {
        tslib_1.__extends(HAPServer3, _super);
        function HAPServer3(accessoryInfo) {
          var _this = _super.call(this) || this;
          _this.unsuccessfulPairAttempts = 0;
          _this.accessoryInfo = accessoryInfo;
          _this.allowInsecureRequest = false;
          _this.httpServer = new eventedhttp_1.EventedHTTPServer();
          _this.httpServer.on("listening", _this.onListening.bind(_this));
          _this.httpServer.on("request", _this.handleRequestOnHAPConnection.bind(_this));
          _this.httpServer.on("connection-closed", _this.handleConnectionClosed.bind(_this));
          return _this;
        }
        HAPServer3.prototype.listen = function(port, host) {
          if (port === void 0) {
            port = 0;
          }
          if (host === "::") {
            host = void 0;
          }
          this.httpServer.listen(port, host);
        };
        HAPServer3.prototype.stop = function() {
          this.httpServer.stop();
        };
        HAPServer3.prototype.destroy = function() {
          this.stop();
          this.removeAllListeners();
        };
        HAPServer3.prototype.sendEventNotifications = function(aid, iid, value, originator, immediateDelivery) {
          try {
            this.httpServer.broadcastEvent(aid, iid, value, originator, immediateDelivery);
          } catch (error) {
            console.warn("[" + this.accessoryInfo.username + "] Error when sending event notifications: " + error.message);
          }
        };
        HAPServer3.prototype.onListening = function(port, hostname) {
          this.emit("listening", port, hostname);
        };
        HAPServer3.prototype.handleRequestOnHAPConnection = function(connection, request, response) {
          var _this = this;
          debug("[%s] HAP Request: %s %s", this.accessoryInfo.username, request.method, request.url);
          var buffers = [];
          request.on("data", function(data) {
            return buffers.push(data);
          });
          request.on("end", function() {
            var url = new url_1.URL(request.url, "http://hap-nodejs.local");
            var handler = _this.getHandler(url);
            if (!handler) {
              debug("[%s] WARNING: Handler for %s not implemented", _this.accessoryInfo.username, request.url);
              response.writeHead(404, {
                "Content-Type": "application/hap+json"
                /* HAPMimeTypes.HAP_JSON */
              });
              response.end(JSON.stringify({
                status: -70409
                /* HAPStatus.RESOURCE_DOES_NOT_EXIST */
              }));
            } else {
              var data = Buffer.concat(buffers);
              try {
                handler(connection, url, request, data, response);
              } catch (error) {
                debug("[%s] Error executing route handler: %s", _this.accessoryInfo.username, error.stack);
                response.writeHead(500, {
                  "Content-Type": "application/hap+json"
                  /* HAPMimeTypes.HAP_JSON */
                });
                response.end(JSON.stringify({
                  status: -70403
                  /* HAPStatus.RESOURCE_BUSY */
                }));
              }
            }
          });
        };
        HAPServer3.prototype.handleConnectionClosed = function(connection) {
          this.emit("connection-closed", connection);
        };
        HAPServer3.prototype.getHandler = function(url) {
          switch (url.pathname.toLowerCase()) {
            case "/identify":
              return this.handleIdentifyRequest.bind(this);
            case "/pair-setup":
              return this.handlePairSetup.bind(this);
            case "/pair-verify":
              return this.handlePairVerify.bind(this);
            case "/pairings":
              return this.handlePairings.bind(this);
            case "/accessories":
              return this.handleAccessories.bind(this);
            case "/characteristics":
              return this.handleCharacteristics.bind(this);
            case "/prepare":
              return this.handlePrepareWrite.bind(this);
            case "/resource":
              return this.handleResource.bind(this);
            default:
              return void 0;
          }
        };
        HAPServer3.prototype.handleIdentifyRequest = function(connection, url, request, data, response) {
          var _this = this;
          if (this.accessoryInfo.paired() && !this.allowInsecureRequest) {
            response.writeHead(400, {
              "Content-Type": "application/hap+json"
              /* HAPMimeTypes.HAP_JSON */
            });
            response.end(JSON.stringify({
              status: -70401
              /* HAPStatus.INSUFFICIENT_PRIVILEGES */
            }));
            return;
          }
          this.emit("identify", (0, once_1.once)(function(err) {
            if (!err) {
              debug("[%s] Identification success", _this.accessoryInfo.username);
              response.writeHead(
                204
                /* HAPHTTPCode.NO_CONTENT */
              );
              response.end();
            } else {
              debug("[%s] Identification error: %s", _this.accessoryInfo.username, err.message);
              response.writeHead(500, {
                "Content-Type": "application/hap+json"
                /* HAPMimeTypes.HAP_JSON */
              });
              response.end(JSON.stringify({
                status: -70403
                /* HAPStatus.RESOURCE_BUSY */
              }));
            }
          }));
        };
        HAPServer3.prototype.handlePairSetup = function(connection, url, request, data, response) {
          if (!this.allowInsecureRequest && this.accessoryInfo.paired()) {
            response.writeHead(200, { "Content-Type": "application/pairing+tlv8" });
            response.end(tlv.encode(
              6,
              2,
              7,
              6
              /* TLVErrorCode.UNAVAILABLE */
            ));
            return;
          }
          if (this.unsuccessfulPairAttempts > 100) {
            debug("[%s] Reached maximum amount of unsuccessful pair attempts!", this.accessoryInfo.username);
            response.writeHead(200, { "Content-Type": "application/pairing+tlv8" });
            response.end(tlv.encode(
              6,
              2,
              7,
              5
              /* TLVErrorCode.MAX_TRIES */
            ));
            return;
          }
          var tlvData = tlv.decode(data);
          var sequence = tlvData[
            6
            /* TLVValues.SEQUENCE_NUM */
          ][0];
          if (sequence === 1) {
            this.handlePairSetupM1(connection, request, response);
          } else if (sequence === 3 && connection._pairSetupState === 2) {
            this.handlePairSetupM3(connection, request, response, tlvData);
          } else if (sequence === 5 && connection._pairSetupState === 4) {
            this.handlePairSetupM5(connection, request, response, tlvData);
          } else {
            response.writeHead(400, { "Content-Type": "application/pairing+tlv8" });
            response.end(tlv.encode(
              6,
              sequence + 1,
              7,
              1
              /* TLVErrorCode.UNKNOWN */
            ));
            return;
          }
        };
        HAPServer3.prototype.handlePairSetupM1 = function(connection, request, response) {
          var _this = this;
          debug("[%s] Pair step 1/5", this.accessoryInfo.username);
          var salt = crypto_1.default.randomBytes(16);
          var srpParams = fast_srp_hap_1.SRP.params.hap;
          fast_srp_hap_1.SRP.genKey(32).then(function(key) {
            var srpServer = new fast_srp_hap_1.SrpServer(srpParams, salt, Buffer.from("Pair-Setup"), Buffer.from(_this.accessoryInfo.pincode), key);
            var srpB = srpServer.computeB();
            connection.srpServer = srpServer;
            response.writeHead(200, { "Content-Type": "application/pairing+tlv8" });
            response.end(tlv.encode(6, 2, 2, salt, 3, srpB));
            connection._pairSetupState = 2;
          }).catch(function(error) {
            debug("[%s] Error occurred when generating srp key: %s", _this.accessoryInfo.username, error.message);
            response.writeHead(200, { "Content-Type": "application/pairing+tlv8" });
            response.end(tlv.encode(
              6,
              2,
              7,
              1
              /* TLVErrorCode.UNKNOWN */
            ));
            return;
          });
        };
        HAPServer3.prototype.handlePairSetupM3 = function(connection, request, response, tlvData) {
          debug("[%s] Pair step 2/5", this.accessoryInfo.username);
          var A = tlvData[
            3
            /* TLVValues.PUBLIC_KEY */
          ];
          var M1 = tlvData[
            4
            /* TLVValues.PASSWORD_PROOF */
          ];
          var srpServer = connection.srpServer;
          srpServer.setA(A);
          try {
            srpServer.checkM1(M1);
          } catch (err) {
            this.unsuccessfulPairAttempts++;
            debug("[%s] Error while checking pincode: %s", this.accessoryInfo.username, err.message);
            response.writeHead(200, { "Content-Type": "application/pairing+tlv8" });
            response.end(tlv.encode(
              6,
              4,
              7,
              2
              /* TLVErrorCode.AUTHENTICATION */
            ));
            connection._pairSetupState = void 0;
            return;
          }
          var M2 = srpServer.computeM2();
          response.writeHead(200, { "Content-Type": "application/pairing+tlv8" });
          response.end(tlv.encode(6, 4, 4, M2));
          connection._pairSetupState = 4;
        };
        HAPServer3.prototype.handlePairSetupM5 = function(connection, request, response, tlvData) {
          debug("[%s] Pair step 3/5", this.accessoryInfo.username);
          var srpServer = connection.srpServer;
          var encryptedData = tlvData[
            5
            /* TLVValues.ENCRYPTED_DATA */
          ];
          var messageData = Buffer.alloc(encryptedData.length - 16);
          var authTagData = Buffer.alloc(16);
          encryptedData.copy(messageData, 0, 0, encryptedData.length - 16);
          encryptedData.copy(authTagData, 0, encryptedData.length - 16, encryptedData.length);
          var S_private = srpServer.computeK();
          var encSalt = Buffer.from("Pair-Setup-Encrypt-Salt");
          var encInfo = Buffer.from("Pair-Setup-Encrypt-Info");
          var outputKey = hapCrypto.HKDF("sha512", encSalt, S_private, encInfo, 32);
          var plaintext;
          try {
            plaintext = hapCrypto.chacha20_poly1305_decryptAndVerify(outputKey, Buffer.from("PS-Msg05"), null, messageData, authTagData);
          } catch (error) {
            debug("[%s] Error while decrypting and verifying M5 subTlv: %s", this.accessoryInfo.username);
            response.writeHead(200, { "Content-Type": "application/pairing+tlv8" });
            response.end(tlv.encode(
              6,
              4,
              7,
              2
              /* TLVErrorCode.AUTHENTICATION */
            ));
            connection._pairSetupState = void 0;
            return;
          }
          var M5Packet = tlv.decode(plaintext);
          var clientUsername = M5Packet[
            1
            /* TLVValues.USERNAME */
          ];
          var clientLTPK = M5Packet[
            3
            /* TLVValues.PUBLIC_KEY */
          ];
          var clientProof = M5Packet[
            10
            /* TLVValues.PROOF */
          ];
          this.handlePairSetupM5_2(connection, request, response, clientUsername, clientLTPK, clientProof, outputKey);
        };
        HAPServer3.prototype.handlePairSetupM5_2 = function(connection, request, response, clientUsername, clientLTPK, clientProof, hkdfEncKey) {
          debug("[%s] Pair step 4/5", this.accessoryInfo.username);
          var S_private = connection.srpServer.computeK();
          var controllerSalt = Buffer.from("Pair-Setup-Controller-Sign-Salt");
          var controllerInfo = Buffer.from("Pair-Setup-Controller-Sign-Info");
          var outputKey = hapCrypto.HKDF("sha512", controllerSalt, S_private, controllerInfo, 32);
          var completeData = Buffer.concat([outputKey, clientUsername, clientLTPK]);
          if (!tweetnacl_1.default.sign.detached.verify(completeData, clientProof, clientLTPK)) {
            debug("[%s] Invalid signature", this.accessoryInfo.username);
            response.writeHead(200, { "Content-Type": "application/pairing+tlv8" });
            response.end(tlv.encode(
              6,
              6,
              7,
              2
              /* TLVErrorCode.AUTHENTICATION */
            ));
            connection._pairSetupState = void 0;
            return;
          }
          this.handlePairSetupM5_3(connection, request, response, clientUsername, clientLTPK, hkdfEncKey);
        };
        HAPServer3.prototype.handlePairSetupM5_3 = function(connection, request, response, clientUsername, clientLTPK, hkdfEncKey) {
          var _this = this;
          debug("[%s] Pair step 5/5", this.accessoryInfo.username);
          var S_private = connection.srpServer.computeK();
          var accessorySalt = Buffer.from("Pair-Setup-Accessory-Sign-Salt");
          var accessoryInfo = Buffer.from("Pair-Setup-Accessory-Sign-Info");
          var outputKey = hapCrypto.HKDF("sha512", accessorySalt, S_private, accessoryInfo, 32);
          var serverLTPK = this.accessoryInfo.signPk;
          var usernameData = Buffer.from(this.accessoryInfo.username);
          var material = Buffer.concat([outputKey, usernameData, serverLTPK]);
          var privateKey = Buffer.from(this.accessoryInfo.signSk);
          var serverProof = tweetnacl_1.default.sign.detached(material, privateKey);
          var message = tlv.encode(1, usernameData, 3, serverLTPK, 10, serverProof);
          var encrypted = hapCrypto.chacha20_poly1305_encryptAndSeal(hkdfEncKey, Buffer.from("PS-Msg06"), null, message);
          this.emit("pair", clientUsername.toString(), clientLTPK, (0, once_1.once)(function(err) {
            if (err) {
              debug("[%s] Error adding pairing info: %s", _this.accessoryInfo.username, err.message);
              response.writeHead(200, { "Content-Type": "application/pairing+tlv8" });
              response.end(tlv.encode(
                6,
                6,
                7,
                1
                /* TLVErrorCode.UNKNOWN */
              ));
              connection._pairSetupState = void 0;
              return;
            }
            response.writeHead(200, { "Content-Type": "application/pairing+tlv8" });
            response.end(tlv.encode(6, 6, 5, Buffer.concat([encrypted.ciphertext, encrypted.authTag])));
            connection._pairSetupState = void 0;
          }));
        };
        HAPServer3.prototype.handlePairVerify = function(connection, url, request, data, response) {
          var tlvData = tlv.decode(data);
          var sequence = tlvData[
            6
            /* TLVValues.SEQUENCE_NUM */
          ][0];
          if (sequence === 1) {
            this.handlePairVerifyM1(connection, request, response, tlvData);
          } else if (sequence === 3 && connection._pairVerifyState === 2) {
            this.handlePairVerifyM3(connection, request, response, tlvData);
          } else {
            response.writeHead(400, { "Content-Type": "application/pairing+tlv8" });
            response.end(tlv.encode(
              6,
              sequence + 1,
              7,
              1
              /* TLVErrorCode.UNKNOWN */
            ));
            return;
          }
        };
        HAPServer3.prototype.handlePairVerifyM1 = function(connection, request, response, tlvData) {
          debug("[%s] Pair verify step 1/2", this.accessoryInfo.username);
          var clientPublicKey = tlvData[
            3
            /* TLVValues.PUBLIC_KEY */
          ];
          var keyPair = hapCrypto.generateCurve25519KeyPair();
          var secretKey = Buffer.from(keyPair.secretKey);
          var publicKey = Buffer.from(keyPair.publicKey);
          var sharedSec = Buffer.from(hapCrypto.generateCurve25519SharedSecKey(secretKey, clientPublicKey));
          var usernameData = Buffer.from(this.accessoryInfo.username);
          var material = Buffer.concat([publicKey, usernameData, clientPublicKey]);
          var privateKey = Buffer.from(this.accessoryInfo.signSk);
          var serverProof = tweetnacl_1.default.sign.detached(material, privateKey);
          var encSalt = Buffer.from("Pair-Verify-Encrypt-Salt");
          var encInfo = Buffer.from("Pair-Verify-Encrypt-Info");
          var outputKey = hapCrypto.HKDF("sha512", encSalt, sharedSec, encInfo, 32).slice(0, 32);
          connection.encryption = new eventedhttp_1.HAPEncryption(clientPublicKey, secretKey, publicKey, sharedSec, outputKey);
          var message = tlv.encode(1, usernameData, 10, serverProof);
          var encrypted = hapCrypto.chacha20_poly1305_encryptAndSeal(outputKey, Buffer.from("PV-Msg02"), null, message);
          response.writeHead(200, { "Content-Type": "application/pairing+tlv8" });
          response.end(tlv.encode(6, 2, 5, Buffer.concat([encrypted.ciphertext, encrypted.authTag]), 3, publicKey));
          connection._pairVerifyState = 2;
        };
        HAPServer3.prototype.handlePairVerifyM3 = function(connection, request, response, objects) {
          debug("[%s] Pair verify step 2/2", this.accessoryInfo.username);
          var encryptedData = objects[
            5
            /* TLVValues.ENCRYPTED_DATA */
          ];
          var messageData = Buffer.alloc(encryptedData.length - 16);
          var authTagData = Buffer.alloc(16);
          encryptedData.copy(messageData, 0, 0, encryptedData.length - 16);
          encryptedData.copy(authTagData, 0, encryptedData.length - 16, encryptedData.length);
          var enc = connection.encryption;
          var plaintext;
          try {
            plaintext = hapCrypto.chacha20_poly1305_decryptAndVerify(enc.hkdfPairEncryptionKey, Buffer.from("PV-Msg03"), null, messageData, authTagData);
          } catch (error) {
            debug("[%s] M3: Failed to decrypt and/or verify", this.accessoryInfo.username);
            response.writeHead(200, { "Content-Type": "application/pairing+tlv8" });
            response.end(tlv.encode(
              6,
              4,
              7,
              2
              /* TLVErrorCode.AUTHENTICATION */
            ));
            connection._pairVerifyState = void 0;
            return;
          }
          var decoded = tlv.decode(plaintext);
          var clientUsername = decoded[
            1
            /* TLVValues.USERNAME */
          ];
          var proof = decoded[
            10
            /* TLVValues.PROOF */
          ];
          var material = Buffer.concat([enc.clientPublicKey, clientUsername, enc.publicKey]);
          var clientPublicKey = this.accessoryInfo.getClientPublicKey(clientUsername.toString());
          if (!clientPublicKey) {
            debug("[%s] Client %s attempting to verify, but we are not paired; rejecting client", this.accessoryInfo.username, clientUsername);
            response.writeHead(200, { "Content-Type": "application/pairing+tlv8" });
            response.end(tlv.encode(
              6,
              4,
              7,
              2
              /* TLVErrorCode.AUTHENTICATION */
            ));
            connection._pairVerifyState = void 0;
            return;
          }
          if (!tweetnacl_1.default.sign.detached.verify(material, proof, clientPublicKey)) {
            debug("[%s] Client %s provided an invalid signature", this.accessoryInfo.username, clientUsername);
            response.writeHead(200, { "Content-Type": "application/pairing+tlv8" });
            response.end(tlv.encode(
              6,
              4,
              7,
              2
              /* TLVErrorCode.AUTHENTICATION */
            ));
            connection._pairVerifyState = void 0;
            return;
          }
          debug("[%s] Client %s verification complete", this.accessoryInfo.username, clientUsername);
          response.writeHead(200, { "Content-Type": "application/pairing+tlv8" });
          response.end(tlv.encode(
            6,
            4
            /* PairingStates.M4 */
          ));
          var encSalt = Buffer.from("Control-Salt");
          var infoRead = Buffer.from("Control-Read-Encryption-Key");
          var infoWrite = Buffer.from("Control-Write-Encryption-Key");
          enc.accessoryToControllerKey = hapCrypto.HKDF("sha512", encSalt, enc.sharedSecret, infoRead, 32);
          enc.controllerToAccessoryKey = hapCrypto.HKDF("sha512", encSalt, enc.sharedSecret, infoWrite, 32);
          connection.connectionAuthenticated(clientUsername.toString());
          connection._pairVerifyState = void 0;
        };
        HAPServer3.prototype.handlePairings = function(connection, url, request, data, response) {
          var _this = this;
          if (!this.allowInsecureRequest && !connection.isAuthenticated()) {
            response.writeHead(470, {
              "Content-Type": "application/hap+json"
              /* HAPMimeTypes.HAP_JSON */
            });
            response.end(JSON.stringify({
              status: -70401
              /* HAPStatus.INSUFFICIENT_PRIVILEGES */
            }));
            return;
          }
          var objects = tlv.decode(data);
          var method = objects[
            0
            /* TLVValues.METHOD */
          ][0];
          var state = objects[
            6
            /* TLVValues.STATE */
          ][0];
          if (state !== 1) {
            return;
          }
          if (method === 3) {
            var identifier = objects[
              1
              /* TLVValues.IDENTIFIER */
            ].toString();
            var publicKey = objects[
              3
              /* TLVValues.PUBLIC_KEY */
            ];
            var permissions = objects[
              11
              /* TLVValues.PERMISSIONS */
            ][0];
            this.emit("add-pairing", connection, identifier, publicKey, permissions, (0, once_1.once)(function(error) {
              if (error > 0) {
                debug("[%s] Pairings: failed ADD_PAIRING with code %d", _this.accessoryInfo.username, error);
                response.writeHead(200, { "Content-Type": "application/pairing+tlv8" });
                response.end(tlv.encode(6, 2, 7, error));
                return;
              }
              response.writeHead(200, { "Content-Type": "application/pairing+tlv8" });
              response.end(tlv.encode(
                6,
                2
                /* PairingStates.M2 */
              ));
              debug("[%s] Pairings: successfully executed ADD_PAIRING", _this.accessoryInfo.username);
            }));
          } else if (method === 4) {
            var identifier = objects[
              1
              /* TLVValues.IDENTIFIER */
            ].toString();
            this.emit("remove-pairing", connection, identifier, (0, once_1.once)(function(error) {
              if (error > 0) {
                debug("[%s] Pairings: failed REMOVE_PAIRING with code %d", _this.accessoryInfo.username, error);
                response.writeHead(200, { "Content-Type": "application/pairing+tlv8" });
                response.end(tlv.encode(6, 2, 7, error));
                return;
              }
              response.writeHead(200, { "Content-Type": "application/pairing+tlv8" });
              response.end(tlv.encode(
                6,
                2
                /* PairingStates.M2 */
              ));
              debug("[%s] Pairings: successfully executed REMOVE_PAIRING", _this.accessoryInfo.username);
            }));
          } else if (method === 5) {
            this.emit("list-pairings", connection, (0, once_1.once)(function(error, data2) {
              if (error > 0) {
                debug("[%s] Pairings: failed LIST_PAIRINGS with code %d", _this.accessoryInfo.username, error);
                response.writeHead(200, { "Content-Type": "application/pairing+tlv8" });
                response.end(tlv.encode(6, 2, 7, error));
                return;
              }
              var tlvList = [];
              data2.forEach(function(value, index) {
                if (index > 0) {
                  tlvList.push(255, Buffer.alloc(0));
                }
                tlvList.push(1, value.username, 3, value.publicKey, 11, value.permission);
              });
              var list = tlv.encode.apply(tlv, tslib_1.__spreadArray([
                6,
                2
                /* PairingStates.M2 */
              ], tslib_1.__read(tlvList), false));
              response.writeHead(200, {
                "Content-Type": "application/pairing+tlv8"
                /* HAPMimeTypes.PAIRING_TLV8 */
              });
              response.end(list);
              debug("[%s] Pairings: successfully executed LIST_PAIRINGS", _this.accessoryInfo.username);
            }));
          }
        };
        HAPServer3.prototype.handleAccessories = function(connection, url, request, data, response) {
          if (!this.allowInsecureRequest && !connection.isAuthenticated()) {
            response.writeHead(470, {
              "Content-Type": "application/hap+json"
              /* HAPMimeTypes.HAP_JSON */
            });
            response.end(JSON.stringify({
              status: -70401
              /* HAPStatus.INSUFFICIENT_PRIVILEGES */
            }));
            return;
          }
          this.emit("accessories", connection, (0, once_1.once)(function(error, result) {
            if (error) {
              response.writeHead(error.httpCode, {
                "Content-Type": "application/hap+json"
                /* HAPMimeTypes.HAP_JSON */
              });
              response.end(JSON.stringify({ status: error.status }));
            } else {
              response.writeHead(200, {
                "Content-Type": "application/hap+json"
                /* HAPMimeTypes.HAP_JSON */
              });
              response.end(JSON.stringify(result));
            }
          }));
        };
        HAPServer3.prototype.handleCharacteristics = function(connection, url, request, data, response) {
          var e_1, _a;
          if (!this.allowInsecureRequest && !connection.isAuthenticated()) {
            response.writeHead(470, {
              "Content-Type": "application/hap+json"
              /* HAPMimeTypes.HAP_JSON */
            });
            response.end(JSON.stringify({
              status: -70401
              /* HAPStatus.INSUFFICIENT_PRIVILEGES */
            }));
            return;
          }
          if (request.method === "GET") {
            var searchParams = url.searchParams;
            var idParam = searchParams.get("id");
            if (!idParam) {
              response.writeHead(400, {
                "Content-Type": "application/hap+json"
                /* HAPMimeTypes.HAP_JSON */
              });
              response.end(JSON.stringify({
                status: -70410
                /* HAPStatus.INVALID_VALUE_IN_REQUEST */
              }));
              return;
            }
            var ids = [];
            try {
              for (var _b = tslib_1.__values(idParam.split(",")), _c = _b.next(); !_c.done; _c = _b.next()) {
                var entry = _c.value;
                var split = entry.split(".");
                ids.push({
                  aid: parseInt(split[0], 10),
                  // accessory id
                  iid: parseInt(split[1], 10)
                  // (characteristic) instance id
                });
              }
            } catch (e_1_1) {
              e_1 = { error: e_1_1 };
            } finally {
              try {
                if (_c && !_c.done && (_a = _b.return)) _a.call(_b);
              } finally {
                if (e_1) throw e_1.error;
              }
            }
            var readRequest = {
              ids,
              includeMeta: (0, internal_types_1.consideredTrue)(searchParams.get("meta")),
              includePerms: (0, internal_types_1.consideredTrue)(searchParams.get("perms")),
              includeType: (0, internal_types_1.consideredTrue)(searchParams.get("type")),
              includeEvent: (0, internal_types_1.consideredTrue)(searchParams.get("ev"))
            };
            this.emit("get-characteristics", connection, readRequest, (0, once_1.once)(function(error, readResponse) {
              var e_2, _a2, e_3, _b2;
              if (error) {
                response.writeHead(error.httpCode, {
                  "Content-Type": "application/hap+json"
                  /* HAPMimeTypes.HAP_JSON */
                });
                response.end(JSON.stringify({ status: error.status }));
                return;
              }
              var characteristics = readResponse.characteristics;
              var errorOccurred = false;
              try {
                for (var characteristics_1 = tslib_1.__values(characteristics), characteristics_1_1 = characteristics_1.next(); !characteristics_1_1.done; characteristics_1_1 = characteristics_1.next()) {
                  var data_1 = characteristics_1_1.value;
                  if (data_1.status) {
                    errorOccurred = true;
                    break;
                  }
                }
              } catch (e_2_1) {
                e_2 = { error: e_2_1 };
              } finally {
                try {
                  if (characteristics_1_1 && !characteristics_1_1.done && (_a2 = characteristics_1.return)) _a2.call(characteristics_1);
                } finally {
                  if (e_2) throw e_2.error;
                }
              }
              if (errorOccurred) {
                try {
                  for (var characteristics_2 = tslib_1.__values(characteristics), characteristics_2_1 = characteristics_2.next(); !characteristics_2_1.done; characteristics_2_1 = characteristics_2.next()) {
                    var data_2 = characteristics_2_1.value;
                    if (!data_2.status) {
                      data_2.status = 0;
                    }
                  }
                } catch (e_3_1) {
                  e_3 = { error: e_3_1 };
                } finally {
                  try {
                    if (characteristics_2_1 && !characteristics_2_1.done && (_b2 = characteristics_2.return)) _b2.call(characteristics_2);
                  } finally {
                    if (e_3) throw e_3.error;
                  }
                }
              }
              response.writeHead(errorOccurred ? 207 : 200, {
                "Content-Type": "application/hap+json"
                /* HAPMimeTypes.HAP_JSON */
              });
              response.end(JSON.stringify({ characteristics }));
            }));
          } else if (request.method === "PUT") {
            if (!connection.isAuthenticated()) {
              if (!request.headers || request.headers && request.headers.authorization !== this.accessoryInfo.pincode) {
                response.writeHead(470, {
                  "Content-Type": "application/hap+json"
                  /* HAPMimeTypes.HAP_JSON */
                });
                response.end(JSON.stringify({
                  status: -70401
                  /* HAPStatus.INSUFFICIENT_PRIVILEGES */
                }));
                return;
              }
            }
            if (data.length === 0) {
              response.writeHead(400, {
                "Content-Type": "application/hap+json"
                /* HAPMimeTypes.HAP_JSON */
              });
              response.end(JSON.stringify({
                status: -70410
                /* HAPStatus.INVALID_VALUE_IN_REQUEST */
              }));
              return;
            }
            var writeRequest = JSON.parse(data.toString("utf8"));
            this.emit("set-characteristics", connection, writeRequest, (0, once_1.once)(function(error, writeResponse) {
              var e_4, _a2;
              if (error) {
                response.writeHead(error.httpCode, {
                  "Content-Type": "application/hap+json"
                  /* HAPMimeTypes.HAP_JSON */
                });
                response.end(JSON.stringify({ status: error.status }));
                return;
              }
              var characteristics = writeResponse.characteristics;
              var multiStatus = false;
              try {
                for (var characteristics_3 = tslib_1.__values(characteristics), characteristics_3_1 = characteristics_3.next(); !characteristics_3_1.done; characteristics_3_1 = characteristics_3.next()) {
                  var data_3 = characteristics_3_1.value;
                  if (data_3.status || data_3.value !== void 0) {
                    multiStatus = true;
                    break;
                  }
                }
              } catch (e_4_1) {
                e_4 = { error: e_4_1 };
              } finally {
                try {
                  if (characteristics_3_1 && !characteristics_3_1.done && (_a2 = characteristics_3.return)) _a2.call(characteristics_3);
                } finally {
                  if (e_4) throw e_4.error;
                }
              }
              if (multiStatus) {
                response.writeHead(207, {
                  "Content-Type": "application/hap+json"
                  /* HAPMimeTypes.HAP_JSON */
                });
                response.end(JSON.stringify({ characteristics }));
              } else {
                response.writeHead(
                  204
                  /* HAPHTTPCode.NO_CONTENT */
                );
                response.end();
              }
            }));
          } else {
            response.writeHead(400, {
              "Content-Type": "application/hap+json"
              /* HAPMimeTypes.HAP_JSON */
            });
            response.end(JSON.stringify({
              status: -70410
              /* HAPStatus.INVALID_VALUE_IN_REQUEST */
            }));
          }
        };
        HAPServer3.prototype.handlePrepareWrite = function(connection, url, request, data, response) {
          var _this = this;
          if (!this.allowInsecureRequest && !connection.isAuthenticated()) {
            response.writeHead(470, {
              "Content-Type": "application/hap+json"
              /* HAPMimeTypes.HAP_JSON */
            });
            response.end(JSON.stringify({
              status: -70401
              /* HAPStatus.INSUFFICIENT_PRIVILEGES */
            }));
            return;
          }
          if (request.method === "PUT") {
            if (data.length === 0) {
              response.writeHead(400, {
                "Content-Type": "application/hap+json"
                /* HAPMimeTypes.HAP_JSON */
              });
              response.end(JSON.stringify({
                status: -70410
                /* HAPStatus.INVALID_VALUE_IN_REQUEST */
              }));
              return;
            }
            var prepareRequest_1 = JSON.parse(data.toString());
            if (prepareRequest_1.pid && prepareRequest_1.ttl) {
              debug("[%s] Received prepare write request with pid %d and ttl %d", this.accessoryInfo.username, prepareRequest_1.pid, prepareRequest_1.ttl);
              if (connection.timedWriteTimeout) {
                clearTimeout(connection.timedWriteTimeout);
              }
              connection.timedWritePid = prepareRequest_1.pid;
              connection.timedWriteTimeout = setTimeout(function() {
                debug("[%s] Timed write request timed out for pid %d", _this.accessoryInfo.username, prepareRequest_1.pid);
                connection.timedWritePid = void 0;
                connection.timedWriteTimeout = void 0;
              }, prepareRequest_1.ttl);
              response.writeHead(200, {
                "Content-Type": "application/hap+json"
                /* HAPMimeTypes.HAP_JSON */
              });
              response.end(JSON.stringify({
                status: 0
                /* HAPStatus.SUCCESS */
              }));
              return;
            } else {
              response.writeHead(400, {
                "Content-Type": "application/hap+json"
                /* HAPMimeTypes.HAP_JSON */
              });
              response.end(JSON.stringify({
                status: -70410
                /* HAPStatus.INVALID_VALUE_IN_REQUEST */
              }));
            }
          } else {
            response.writeHead(400, {
              "Content-Type": "application/hap+json"
              /* HAPMimeTypes.HAP_JSON */
            });
            response.end(JSON.stringify({
              status: -70410
              /* HAPStatus.INVALID_VALUE_IN_REQUEST */
            }));
          }
        };
        HAPServer3.prototype.handleResource = function(connection, url, request, data, response) {
          if (!connection.isAuthenticated()) {
            if (!(this.allowInsecureRequest && request.headers && request.headers.authorization === this.accessoryInfo.pincode)) {
              response.writeHead(470, {
                "Content-Type": "application/hap+json"
                /* HAPMimeTypes.HAP_JSON */
              });
              response.end(JSON.stringify({
                status: -70401
                /* HAPStatus.INSUFFICIENT_PRIVILEGES */
              }));
              return;
            }
          }
          if (request.method === "POST") {
            if (data.length === 0) {
              response.writeHead(400, {
                "Content-Type": "application/hap+json"
                /* HAPMimeTypes.HAP_JSON */
              });
              response.end(JSON.stringify({
                status: -70410
                /* HAPStatus.INVALID_VALUE_IN_REQUEST */
              }));
              return;
            }
            var resourceRequest = JSON.parse(data.toString());
            this.emit("request-resource", resourceRequest, (0, once_1.once)(function(error, resource) {
              if (error) {
                response.writeHead(error.httpCode, {
                  "Content-Type": "application/hap+json"
                  /* HAPMimeTypes.HAP_JSON */
                });
                response.end(JSON.stringify({ status: error.status }));
              } else {
                response.writeHead(200, {
                  "Content-Type": "image/jpeg"
                  /* HAPMimeTypes.IMAGE_JPEG */
                });
                response.end(resource);
              }
            }));
          } else {
            response.writeHead(400, {
              "Content-Type": "application/hap+json"
              /* HAPMimeTypes.HAP_JSON */
            });
            response.end(JSON.stringify({
              status: -70410
              /* HAPStatus.INVALID_VALUE_IN_REQUEST */
            }));
          }
        };
        return HAPServer3;
      })(events_1.EventEmitter)
    );
    exports2.HAPServer = HAPServer2;
  }
});

// vetro-config:HAPStorage
var require_HAPStorage = __commonJS({
  "vetro-config:HAPStorage"(exports2) {
    exports2.HAPStorage = {};
  }
});

// node_modules/hap-nodejs/package.json
var require_package = __commonJS({
  "node_modules/hap-nodejs/package.json"(exports2, module2) {
    module2.exports = {
      name: "hap-nodejs",
      version: "0.14.3",
      description: "HAP-NodeJS is a Node.js implementation of HomeKit Accessory Server.",
      main: "dist/index.js",
      types: "dist/index.d.ts",
      maintainers: [
        "Andreas Bauer <mail@anderl-bauer.de>"
      ],
      author: "Khaos Tian <khaos.tian@gmail.com> (https://tz.is/)",
      homepage: "https://github.com/homebridge/HAP-NodeJS",
      license: "Apache-2.0",
      scripts: {
        clean: "rimraf dist && rimraf coverage",
        lint: "eslint 'src/**/*.{js,ts,json}'",
        build: "rimraf dist && tsc && node .github/node-persist-ignore.js",
        "generate-definitions": "ts-node src/lib/definitions/generate-definitions.ts",
        prepublishOnly: "npm run build",
        postpublish: "npm run clean",
        test: "jest",
        "test-coverage": "jest --coverage",
        start: "node dist/BridgedCore.js",
        docs: "typedoc",
        "lint-docs": "typedoc --emit none"
      },
      keywords: [
        "hap-nodejs",
        "hap",
        "homekit",
        "homekit-accessory-protocol",
        "homekit-server",
        "homekit-protocol",
        "homekit-device",
        "homekit-accessory",
        "hap-server",
        "homekit-support",
        "siri"
      ],
      repository: {
        type: "git",
        url: "git+https://github.com/homebridge/HAP-NodeJS.git"
      },
      bugs: {
        url: "https://github.com/homebridge/HAP-NodeJS/issues"
      },
      engines: {
        node: "^18 || ^20 || ^22 || ^24"
      },
      files: [
        "README.md",
        "LICENSE",
        "dist",
        "@types"
      ],
      dependencies: {
        "@homebridge/ciao": "^1.3.6",
        "@homebridge/dbus-native": "^0.7.4",
        "bonjour-hap": "^3.10.1",
        debug: "^4.4.3",
        "fast-srp-hap": "^2.0.4",
        "futoin-hkdf": "^1.5.3",
        "node-persist": "^0.0.12",
        "source-map-support": "^0.5.21",
        tslib: "^2.8.1",
        tweetnacl: "^1.0.3"
      },
      devDependencies: {
        "@types/debug": "^4.1.13",
        "@types/escape-html": "^1.0.4",
        "@types/jest": "^29.5.14",
        "@types/node": "^25.5.0",
        "@types/plist": "^3.0.5",
        "@typescript-eslint/eslint-plugin": "^8.57.2",
        "@typescript-eslint/parser": "^8.57.2",
        axios: "^1.14.0",
        commander: "^13.1.0",
        "escape-html": "^1.0.3",
        eslint: "^8.57.1",
        "http-parser-js": "^0.5.10",
        jest: "^29.7.0",
        rimraf: "^6.1.3",
        semver: "^7.7.4",
        "simple-plist": "^1.4.0",
        "ts-jest": "^29.4.6",
        "ts-node": "^10.9.2",
        typedoc: "^0.28.18",
        typescript: "^5.9.3"
      }
    };
  }
});

// node_modules/hap-nodejs/dist/lib/model/AccessoryInfo.js
var require_AccessoryInfo = __commonJS({
  "node_modules/hap-nodejs/dist/lib/model/AccessoryInfo.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: true });
    exports2.AccessoryInfo = exports2.PermissionTypes = void 0;
    var tslib_1 = (init_tslib_es6(), __toCommonJS(tslib_es6_exports));
    var assert_1 = tslib_1.__importDefault(require("assert"));
    var crypto_1 = tslib_1.__importDefault(require("crypto"));
    var tweetnacl_1 = tslib_1.__importDefault(require_nacl_fast());
    var util_1 = tslib_1.__importDefault(require("util"));
    var eventedhttp_1 = require_eventedhttp();
    var HAPStorage_1 = require_HAPStorage();
    function getVersion() {
      var packageJson = require_package();
      return packageJson.version;
    }
    var PermissionTypes;
    (function(PermissionTypes2) {
      PermissionTypes2[PermissionTypes2["USER"] = 0] = "USER";
      PermissionTypes2[PermissionTypes2["ADMIN"] = 1] = "ADMIN";
    })(PermissionTypes || (exports2.PermissionTypes = PermissionTypes = {}));
    var AccessoryInfo2 = (
      /** @class */
      (function() {
        function AccessoryInfo3(username) {
          var _this = this;
          this.configVersion = 1;
          this.lastFirmwareVersion = "";
          this.paired = function() {
            return Object.keys(_this.pairedClients).length > 0;
          };
          this.username = username;
          this.displayName = "";
          this.model = "";
          this.category = 1;
          this.pincode = "";
          this.signSk = Buffer.alloc(0);
          this.signPk = Buffer.alloc(0);
          this.pairedClients = {};
          this.pairedAdminClients = 0;
          this.configHash = "";
          this.setupID = "";
        }
        AccessoryInfo3.prototype.addPairedClient = function(username, publicKey, permission) {
          this.pairedClients[username] = {
            username,
            publicKey,
            permission
          };
          if (permission === 1) {
            this.pairedAdminClients++;
          }
        };
        AccessoryInfo3.prototype.updatePermission = function(username, permission) {
          var pairingInformation = this.pairedClients[username];
          if (pairingInformation) {
            var oldPermission = pairingInformation.permission;
            pairingInformation.permission = permission;
            if (oldPermission === 1 && permission !== 1) {
              this.pairedAdminClients--;
            } else if (oldPermission !== 1 && permission === 1) {
              this.pairedAdminClients++;
            }
          }
        };
        AccessoryInfo3.prototype.listPairings = function() {
          var e_1, _a;
          var array = [];
          try {
            for (var _b = tslib_1.__values(Object.values(this.pairedClients)), _c = _b.next(); !_c.done; _c = _b.next()) {
              var pairingInformation = _c.value;
              array.push(pairingInformation);
            }
          } catch (e_1_1) {
            e_1 = { error: e_1_1 };
          } finally {
            try {
              if (_c && !_c.done && (_a = _b.return)) _a.call(_b);
            } finally {
              if (e_1) throw e_1.error;
            }
          }
          return array;
        };
        AccessoryInfo3.prototype.removePairedClient = function(connection, username) {
          var e_2, _a;
          this._removePairedClient0(connection, username);
          if (this.pairedAdminClients === 0) {
            try {
              for (var _b = tslib_1.__values(Object.keys(this.pairedClients)), _c = _b.next(); !_c.done; _c = _b.next()) {
                var username0 = _c.value;
                this._removePairedClient0(connection, username0);
              }
            } catch (e_2_1) {
              e_2 = { error: e_2_1 };
            } finally {
              try {
                if (_c && !_c.done && (_a = _b.return)) _a.call(_b);
              } finally {
                if (e_2) throw e_2.error;
              }
            }
          }
        };
        AccessoryInfo3.prototype._removePairedClient0 = function(connection, username) {
          if (this.pairedClients[username] && this.pairedClients[username].permission === 1) {
            this.pairedAdminClients--;
          }
          delete this.pairedClients[username];
          eventedhttp_1.EventedHTTPServer.destroyExistingConnectionsAfterUnpair(connection, username);
        };
        AccessoryInfo3.prototype.isPaired = function(username) {
          return !!this.pairedClients[username];
        };
        AccessoryInfo3.prototype.hasAdminPermissions = function(username) {
          if (!username) {
            return false;
          }
          var pairingInformation = this.pairedClients[username];
          return !!pairingInformation && pairingInformation.permission === 1;
        };
        AccessoryInfo3.prototype.getClientPublicKey = function(username) {
          var pairingInformation = this.pairedClients[username];
          if (pairingInformation) {
            return pairingInformation.publicKey;
          } else {
            return void 0;
          }
        };
        AccessoryInfo3.prototype.checkForCurrentConfigurationNumberIncrement = function(configuration, checkFirmwareIncrement) {
          var shasum = crypto_1.default.createHash("sha1");
          shasum.update(JSON.stringify(configuration));
          var configHash = shasum.digest("hex");
          var changed = false;
          if (configHash !== this.configHash) {
            this.configVersion++;
            this.configHash = configHash;
            this.ensureConfigVersionBounds();
            changed = true;
          }
          if (checkFirmwareIncrement) {
            var version = getVersion();
            if (this.lastFirmwareVersion !== version) {
              this.lastFirmwareVersion = version;
              changed = true;
            }
          }
          if (changed) {
            this.save();
          }
          return changed;
        };
        AccessoryInfo3.prototype.getConfigVersion = function() {
          return this.configVersion;
        };
        AccessoryInfo3.prototype.ensureConfigVersionBounds = function() {
          this.configVersion = this.configVersion % (65535 + 1);
          if (this.configVersion === 0) {
            this.configVersion = 1;
          }
        };
        AccessoryInfo3.prototype.save = function() {
          var e_3, _a;
          var saved = {
            displayName: this.displayName,
            category: this.category,
            pincode: this.pincode,
            signSk: this.signSk.toString("hex"),
            signPk: this.signPk.toString("hex"),
            pairedClients: {},
            // moving permissions into an extra object, so there is nothing to migrate from old files.
            // if the legacy node-persist storage should be upgraded some time, it would be reasonable to combine the storage
            // of public keys (pairedClients object) and permissions.
            pairedClientsPermission: {},
            configVersion: this.configVersion,
            configHash: this.configHash,
            setupID: this.setupID,
            lastFirmwareVersion: this.lastFirmwareVersion
          };
          try {
            for (var _b = tslib_1.__values(Object.entries(this.pairedClients)), _c = _b.next(); !_c.done; _c = _b.next()) {
              var _d = tslib_1.__read(_c.value, 2), username = _d[0], pairingInformation = _d[1];
              saved.pairedClients[username] = pairingInformation.publicKey.toString("hex");
              saved.pairedClientsPermission[username] = pairingInformation.permission;
            }
          } catch (e_3_1) {
            e_3 = { error: e_3_1 };
          } finally {
            try {
              if (_c && !_c.done && (_a = _b.return)) _a.call(_b);
            } finally {
              if (e_3) throw e_3.error;
            }
          }
          var key = AccessoryInfo3.persistKey(this.username);
          HAPStorage_1.HAPStorage.storage().setItemSync(key, saved);
        };
        AccessoryInfo3.persistKey = function(username) {
          return util_1.default.format("AccessoryInfo.%s.json", username.replace(/:/g, "").toUpperCase());
        };
        AccessoryInfo3.create = function(username) {
          AccessoryInfo3.assertValidUsername(username);
          var accessoryInfo = new AccessoryInfo3(username);
          accessoryInfo.lastFirmwareVersion = getVersion();
          var keyPair = tweetnacl_1.default.sign.keyPair();
          accessoryInfo.signSk = Buffer.from(keyPair.secretKey);
          accessoryInfo.signPk = Buffer.from(keyPair.publicKey);
          return accessoryInfo;
        };
        AccessoryInfo3.load = function(username) {
          var e_4, _a;
          AccessoryInfo3.assertValidUsername(username);
          var key = AccessoryInfo3.persistKey(username);
          var saved = HAPStorage_1.HAPStorage.storage().getItem(key);
          if (saved) {
            var info = new AccessoryInfo3(username);
            info.displayName = saved.displayName || "";
            info.category = saved.category || "";
            info.pincode = saved.pincode || "";
            info.signSk = Buffer.from(saved.signSk || "", "hex");
            info.signPk = Buffer.from(saved.signPk || "", "hex");
            info.pairedClients = {};
            try {
              for (var _b = tslib_1.__values(Object.keys(saved.pairedClients || {})), _c = _b.next(); !_c.done; _c = _b.next()) {
                var username_1 = _c.value;
                var publicKey = saved.pairedClients[username_1];
                var permission = saved.pairedClientsPermission ? saved.pairedClientsPermission[username_1] : void 0;
                if (permission === void 0) {
                  permission = 1;
                }
                info.pairedClients[username_1] = {
                  username: username_1,
                  publicKey: Buffer.from(publicKey, "hex"),
                  permission
                };
                if (permission === 1) {
                  info.pairedAdminClients++;
                }
              }
            } catch (e_4_1) {
              e_4 = { error: e_4_1 };
            } finally {
              try {
                if (_c && !_c.done && (_a = _b.return)) _a.call(_b);
              } finally {
                if (e_4) throw e_4.error;
              }
            }
            info.configVersion = saved.configVersion || 1;
            info.configHash = saved.configHash || "";
            info.setupID = saved.setupID || "";
            info.lastFirmwareVersion = saved.lastFirmwareVersion || getVersion();
            info.ensureConfigVersionBounds();
            return info;
          } else {
            return null;
          }
        };
        AccessoryInfo3.remove = function(username) {
          var key = AccessoryInfo3.persistKey(username);
          HAPStorage_1.HAPStorage.storage().removeItemSync(key);
        };
        AccessoryInfo3.assertValidUsername = function(username) {
          assert_1.default.ok(AccessoryInfo3.deviceIdPattern.test(username), "The supplied username (" + username + ") is not valid (expected a format like 'XX:XX:XX:XX:XX:XX' with XX being a valid hexadecimal string). Note that, if you had this accessory already paired with the invalid username, you will need to repair the accessory and reconfigure your services in the Home app. Using an invalid username will lead to unexpected behaviour.");
        };
        AccessoryInfo3.deviceIdPattern = /^([0-9A-Fa-f]{2}[:-]){5}([0-9A-Fa-f]{2})$/;
        return AccessoryInfo3;
      })()
    );
    exports2.AccessoryInfo = AccessoryInfo2;
  }
});

// node_modules/source-map/lib/base64.js
var require_base64 = __commonJS({
  "node_modules/source-map/lib/base64.js"(exports2) {
    var intToCharMap = "ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz0123456789+/".split("");
    exports2.encode = function(number) {
      if (0 <= number && number < intToCharMap.length) {
        return intToCharMap[number];
      }
      throw new TypeError("Must be between 0 and 63: " + number);
    };
    exports2.decode = function(charCode) {
      var bigA = 65;
      var bigZ = 90;
      var littleA = 97;
      var littleZ = 122;
      var zero = 48;
      var nine = 57;
      var plus = 43;
      var slash = 47;
      var littleOffset = 26;
      var numberOffset = 52;
      if (bigA <= charCode && charCode <= bigZ) {
        return charCode - bigA;
      }
      if (littleA <= charCode && charCode <= littleZ) {
        return charCode - littleA + littleOffset;
      }
      if (zero <= charCode && charCode <= nine) {
        return charCode - zero + numberOffset;
      }
      if (charCode == plus) {
        return 62;
      }
      if (charCode == slash) {
        return 63;
      }
      return -1;
    };
  }
});

// node_modules/source-map/lib/base64-vlq.js
var require_base64_vlq = __commonJS({
  "node_modules/source-map/lib/base64-vlq.js"(exports2) {
    var base64 = require_base64();
    var VLQ_BASE_SHIFT = 5;
    var VLQ_BASE = 1 << VLQ_BASE_SHIFT;
    var VLQ_BASE_MASK = VLQ_BASE - 1;
    var VLQ_CONTINUATION_BIT = VLQ_BASE;
    function toVLQSigned(aValue) {
      return aValue < 0 ? (-aValue << 1) + 1 : (aValue << 1) + 0;
    }
    function fromVLQSigned(aValue) {
      var isNegative = (aValue & 1) === 1;
      var shifted = aValue >> 1;
      return isNegative ? -shifted : shifted;
    }
    exports2.encode = function base64VLQ_encode(aValue) {
      var encoded = "";
      var digit;
      var vlq = toVLQSigned(aValue);
      do {
        digit = vlq & VLQ_BASE_MASK;
        vlq >>>= VLQ_BASE_SHIFT;
        if (vlq > 0) {
          digit |= VLQ_CONTINUATION_BIT;
        }
        encoded += base64.encode(digit);
      } while (vlq > 0);
      return encoded;
    };
    exports2.decode = function base64VLQ_decode(aStr, aIndex, aOutParam) {
      var strLen = aStr.length;
      var result = 0;
      var shift = 0;
      var continuation, digit;
      do {
        if (aIndex >= strLen) {
          throw new Error("Expected more digits in base 64 VLQ value.");
        }
        digit = base64.decode(aStr.charCodeAt(aIndex++));
        if (digit === -1) {
          throw new Error("Invalid base64 digit: " + aStr.charAt(aIndex - 1));
        }
        continuation = !!(digit & VLQ_CONTINUATION_BIT);
        digit &= VLQ_BASE_MASK;
        result = result + (digit << shift);
        shift += VLQ_BASE_SHIFT;
      } while (continuation);
      aOutParam.value = fromVLQSigned(result);
      aOutParam.rest = aIndex;
    };
  }
});

// node_modules/source-map/lib/util.js
var require_util = __commonJS({
  "node_modules/source-map/lib/util.js"(exports2) {
    function getArg(aArgs, aName, aDefaultValue) {
      if (aName in aArgs) {
        return aArgs[aName];
      } else if (arguments.length === 3) {
        return aDefaultValue;
      } else {
        throw new Error('"' + aName + '" is a required argument.');
      }
    }
    exports2.getArg = getArg;
    var urlRegexp = /^(?:([\w+\-.]+):)?\/\/(?:(\w+:\w+)@)?([\w.-]*)(?::(\d+))?(.*)$/;
    var dataUrlRegexp = /^data:.+\,.+$/;
    function urlParse(aUrl) {
      var match = aUrl.match(urlRegexp);
      if (!match) {
        return null;
      }
      return {
        scheme: match[1],
        auth: match[2],
        host: match[3],
        port: match[4],
        path: match[5]
      };
    }
    exports2.urlParse = urlParse;
    function urlGenerate(aParsedUrl) {
      var url = "";
      if (aParsedUrl.scheme) {
        url += aParsedUrl.scheme + ":";
      }
      url += "//";
      if (aParsedUrl.auth) {
        url += aParsedUrl.auth + "@";
      }
      if (aParsedUrl.host) {
        url += aParsedUrl.host;
      }
      if (aParsedUrl.port) {
        url += ":" + aParsedUrl.port;
      }
      if (aParsedUrl.path) {
        url += aParsedUrl.path;
      }
      return url;
    }
    exports2.urlGenerate = urlGenerate;
    function normalize(aPath) {
      var path = aPath;
      var url = urlParse(aPath);
      if (url) {
        if (!url.path) {
          return aPath;
        }
        path = url.path;
      }
      var isAbsolute = exports2.isAbsolute(path);
      var parts = path.split(/\/+/);
      for (var part, up = 0, i = parts.length - 1; i >= 0; i--) {
        part = parts[i];
        if (part === ".") {
          parts.splice(i, 1);
        } else if (part === "..") {
          up++;
        } else if (up > 0) {
          if (part === "") {
            parts.splice(i + 1, up);
            up = 0;
          } else {
            parts.splice(i, 2);
            up--;
          }
        }
      }
      path = parts.join("/");
      if (path === "") {
        path = isAbsolute ? "/" : ".";
      }
      if (url) {
        url.path = path;
        return urlGenerate(url);
      }
      return path;
    }
    exports2.normalize = normalize;
    function join(aRoot, aPath) {
      if (aRoot === "") {
        aRoot = ".";
      }
      if (aPath === "") {
        aPath = ".";
      }
      var aPathUrl = urlParse(aPath);
      var aRootUrl = urlParse(aRoot);
      if (aRootUrl) {
        aRoot = aRootUrl.path || "/";
      }
      if (aPathUrl && !aPathUrl.scheme) {
        if (aRootUrl) {
          aPathUrl.scheme = aRootUrl.scheme;
        }
        return urlGenerate(aPathUrl);
      }
      if (aPathUrl || aPath.match(dataUrlRegexp)) {
        return aPath;
      }
      if (aRootUrl && !aRootUrl.host && !aRootUrl.path) {
        aRootUrl.host = aPath;
        return urlGenerate(aRootUrl);
      }
      var joined = aPath.charAt(0) === "/" ? aPath : normalize(aRoot.replace(/\/+$/, "") + "/" + aPath);
      if (aRootUrl) {
        aRootUrl.path = joined;
        return urlGenerate(aRootUrl);
      }
      return joined;
    }
    exports2.join = join;
    exports2.isAbsolute = function(aPath) {
      return aPath.charAt(0) === "/" || urlRegexp.test(aPath);
    };
    function relative(aRoot, aPath) {
      if (aRoot === "") {
        aRoot = ".";
      }
      aRoot = aRoot.replace(/\/$/, "");
      var level = 0;
      while (aPath.indexOf(aRoot + "/") !== 0) {
        var index = aRoot.lastIndexOf("/");
        if (index < 0) {
          return aPath;
        }
        aRoot = aRoot.slice(0, index);
        if (aRoot.match(/^([^\/]+:\/)?\/*$/)) {
          return aPath;
        }
        ++level;
      }
      return Array(level + 1).join("../") + aPath.substr(aRoot.length + 1);
    }
    exports2.relative = relative;
    var supportsNullProto = (function() {
      var obj = /* @__PURE__ */ Object.create(null);
      return !("__proto__" in obj);
    })();
    function identity(s) {
      return s;
    }
    function toSetString(aStr) {
      if (isProtoString(aStr)) {
        return "$" + aStr;
      }
      return aStr;
    }
    exports2.toSetString = supportsNullProto ? identity : toSetString;
    function fromSetString(aStr) {
      if (isProtoString(aStr)) {
        return aStr.slice(1);
      }
      return aStr;
    }
    exports2.fromSetString = supportsNullProto ? identity : fromSetString;
    function isProtoString(s) {
      if (!s) {
        return false;
      }
      var length = s.length;
      if (length < 9) {
        return false;
      }
      if (s.charCodeAt(length - 1) !== 95 || s.charCodeAt(length - 2) !== 95 || s.charCodeAt(length - 3) !== 111 || s.charCodeAt(length - 4) !== 116 || s.charCodeAt(length - 5) !== 111 || s.charCodeAt(length - 6) !== 114 || s.charCodeAt(length - 7) !== 112 || s.charCodeAt(length - 8) !== 95 || s.charCodeAt(length - 9) !== 95) {
        return false;
      }
      for (var i = length - 10; i >= 0; i--) {
        if (s.charCodeAt(i) !== 36) {
          return false;
        }
      }
      return true;
    }
    function compareByOriginalPositions(mappingA, mappingB, onlyCompareOriginal) {
      var cmp = strcmp(mappingA.source, mappingB.source);
      if (cmp !== 0) {
        return cmp;
      }
      cmp = mappingA.originalLine - mappingB.originalLine;
      if (cmp !== 0) {
        return cmp;
      }
      cmp = mappingA.originalColumn - mappingB.originalColumn;
      if (cmp !== 0 || onlyCompareOriginal) {
        return cmp;
      }
      cmp = mappingA.generatedColumn - mappingB.generatedColumn;
      if (cmp !== 0) {
        return cmp;
      }
      cmp = mappingA.generatedLine - mappingB.generatedLine;
      if (cmp !== 0) {
        return cmp;
      }
      return strcmp(mappingA.name, mappingB.name);
    }
    exports2.compareByOriginalPositions = compareByOriginalPositions;
    function compareByGeneratedPositionsDeflated(mappingA, mappingB, onlyCompareGenerated) {
      var cmp = mappingA.generatedLine - mappingB.generatedLine;
      if (cmp !== 0) {
        return cmp;
      }
      cmp = mappingA.generatedColumn - mappingB.generatedColumn;
      if (cmp !== 0 || onlyCompareGenerated) {
        return cmp;
      }
      cmp = strcmp(mappingA.source, mappingB.source);
      if (cmp !== 0) {
        return cmp;
      }
      cmp = mappingA.originalLine - mappingB.originalLine;
      if (cmp !== 0) {
        return cmp;
      }
      cmp = mappingA.originalColumn - mappingB.originalColumn;
      if (cmp !== 0) {
        return cmp;
      }
      return strcmp(mappingA.name, mappingB.name);
    }
    exports2.compareByGeneratedPositionsDeflated = compareByGeneratedPositionsDeflated;
    function strcmp(aStr1, aStr2) {
      if (aStr1 === aStr2) {
        return 0;
      }
      if (aStr1 === null) {
        return 1;
      }
      if (aStr2 === null) {
        return -1;
      }
      if (aStr1 > aStr2) {
        return 1;
      }
      return -1;
    }
    function compareByGeneratedPositionsInflated(mappingA, mappingB) {
      var cmp = mappingA.generatedLine - mappingB.generatedLine;
      if (cmp !== 0) {
        return cmp;
      }
      cmp = mappingA.generatedColumn - mappingB.generatedColumn;
      if (cmp !== 0) {
        return cmp;
      }
      cmp = strcmp(mappingA.source, mappingB.source);
      if (cmp !== 0) {
        return cmp;
      }
      cmp = mappingA.originalLine - mappingB.originalLine;
      if (cmp !== 0) {
        return cmp;
      }
      cmp = mappingA.originalColumn - mappingB.originalColumn;
      if (cmp !== 0) {
        return cmp;
      }
      return strcmp(mappingA.name, mappingB.name);
    }
    exports2.compareByGeneratedPositionsInflated = compareByGeneratedPositionsInflated;
    function parseSourceMapInput(str) {
      return JSON.parse(str.replace(/^\)]}'[^\n]*\n/, ""));
    }
    exports2.parseSourceMapInput = parseSourceMapInput;
    function computeSourceURL(sourceRoot, sourceURL, sourceMapURL) {
      sourceURL = sourceURL || "";
      if (sourceRoot) {
        if (sourceRoot[sourceRoot.length - 1] !== "/" && sourceURL[0] !== "/") {
          sourceRoot += "/";
        }
        sourceURL = sourceRoot + sourceURL;
      }
      if (sourceMapURL) {
        var parsed = urlParse(sourceMapURL);
        if (!parsed) {
          throw new Error("sourceMapURL could not be parsed");
        }
        if (parsed.path) {
          var index = parsed.path.lastIndexOf("/");
          if (index >= 0) {
            parsed.path = parsed.path.substring(0, index + 1);
          }
        }
        sourceURL = join(urlGenerate(parsed), sourceURL);
      }
      return normalize(sourceURL);
    }
    exports2.computeSourceURL = computeSourceURL;
  }
});

// node_modules/source-map/lib/array-set.js
var require_array_set = __commonJS({
  "node_modules/source-map/lib/array-set.js"(exports2) {
    var util = require_util();
    var has = Object.prototype.hasOwnProperty;
    var hasNativeMap = typeof Map !== "undefined";
    function ArraySet() {
      this._array = [];
      this._set = hasNativeMap ? /* @__PURE__ */ new Map() : /* @__PURE__ */ Object.create(null);
    }
    ArraySet.fromArray = function ArraySet_fromArray(aArray, aAllowDuplicates) {
      var set = new ArraySet();
      for (var i = 0, len = aArray.length; i < len; i++) {
        set.add(aArray[i], aAllowDuplicates);
      }
      return set;
    };
    ArraySet.prototype.size = function ArraySet_size() {
      return hasNativeMap ? this._set.size : Object.getOwnPropertyNames(this._set).length;
    };
    ArraySet.prototype.add = function ArraySet_add(aStr, aAllowDuplicates) {
      var sStr = hasNativeMap ? aStr : util.toSetString(aStr);
      var isDuplicate = hasNativeMap ? this.has(aStr) : has.call(this._set, sStr);
      var idx = this._array.length;
      if (!isDuplicate || aAllowDuplicates) {
        this._array.push(aStr);
      }
      if (!isDuplicate) {
        if (hasNativeMap) {
          this._set.set(aStr, idx);
        } else {
          this._set[sStr] = idx;
        }
      }
    };
    ArraySet.prototype.has = function ArraySet_has(aStr) {
      if (hasNativeMap) {
        return this._set.has(aStr);
      } else {
        var sStr = util.toSetString(aStr);
        return has.call(this._set, sStr);
      }
    };
    ArraySet.prototype.indexOf = function ArraySet_indexOf(aStr) {
      if (hasNativeMap) {
        var idx = this._set.get(aStr);
        if (idx >= 0) {
          return idx;
        }
      } else {
        var sStr = util.toSetString(aStr);
        if (has.call(this._set, sStr)) {
          return this._set[sStr];
        }
      }
      throw new Error('"' + aStr + '" is not in the set.');
    };
    ArraySet.prototype.at = function ArraySet_at(aIdx) {
      if (aIdx >= 0 && aIdx < this._array.length) {
        return this._array[aIdx];
      }
      throw new Error("No element indexed by " + aIdx);
    };
    ArraySet.prototype.toArray = function ArraySet_toArray() {
      return this._array.slice();
    };
    exports2.ArraySet = ArraySet;
  }
});

// node_modules/source-map/lib/mapping-list.js
var require_mapping_list = __commonJS({
  "node_modules/source-map/lib/mapping-list.js"(exports2) {
    var util = require_util();
    function generatedPositionAfter(mappingA, mappingB) {
      var lineA = mappingA.generatedLine;
      var lineB = mappingB.generatedLine;
      var columnA = mappingA.generatedColumn;
      var columnB = mappingB.generatedColumn;
      return lineB > lineA || lineB == lineA && columnB >= columnA || util.compareByGeneratedPositionsInflated(mappingA, mappingB) <= 0;
    }
    function MappingList() {
      this._array = [];
      this._sorted = true;
      this._last = { generatedLine: -1, generatedColumn: 0 };
    }
    MappingList.prototype.unsortedForEach = function MappingList_forEach(aCallback, aThisArg) {
      this._array.forEach(aCallback, aThisArg);
    };
    MappingList.prototype.add = function MappingList_add(aMapping) {
      if (generatedPositionAfter(this._last, aMapping)) {
        this._last = aMapping;
        this._array.push(aMapping);
      } else {
        this._sorted = false;
        this._array.push(aMapping);
      }
    };
    MappingList.prototype.toArray = function MappingList_toArray() {
      if (!this._sorted) {
        this._array.sort(util.compareByGeneratedPositionsInflated);
        this._sorted = true;
      }
      return this._array;
    };
    exports2.MappingList = MappingList;
  }
});

// node_modules/source-map/lib/source-map-generator.js
var require_source_map_generator = __commonJS({
  "node_modules/source-map/lib/source-map-generator.js"(exports2) {
    var base64VLQ = require_base64_vlq();
    var util = require_util();
    var ArraySet = require_array_set().ArraySet;
    var MappingList = require_mapping_list().MappingList;
    function SourceMapGenerator(aArgs) {
      if (!aArgs) {
        aArgs = {};
      }
      this._file = util.getArg(aArgs, "file", null);
      this._sourceRoot = util.getArg(aArgs, "sourceRoot", null);
      this._skipValidation = util.getArg(aArgs, "skipValidation", false);
      this._sources = new ArraySet();
      this._names = new ArraySet();
      this._mappings = new MappingList();
      this._sourcesContents = null;
    }
    SourceMapGenerator.prototype._version = 3;
    SourceMapGenerator.fromSourceMap = function SourceMapGenerator_fromSourceMap(aSourceMapConsumer) {
      var sourceRoot = aSourceMapConsumer.sourceRoot;
      var generator = new SourceMapGenerator({
        file: aSourceMapConsumer.file,
        sourceRoot
      });
      aSourceMapConsumer.eachMapping(function(mapping) {
        var newMapping = {
          generated: {
            line: mapping.generatedLine,
            column: mapping.generatedColumn
          }
        };
        if (mapping.source != null) {
          newMapping.source = mapping.source;
          if (sourceRoot != null) {
            newMapping.source = util.relative(sourceRoot, newMapping.source);
          }
          newMapping.original = {
            line: mapping.originalLine,
            column: mapping.originalColumn
          };
          if (mapping.name != null) {
            newMapping.name = mapping.name;
          }
        }
        generator.addMapping(newMapping);
      });
      aSourceMapConsumer.sources.forEach(function(sourceFile) {
        var sourceRelative = sourceFile;
        if (sourceRoot !== null) {
          sourceRelative = util.relative(sourceRoot, sourceFile);
        }
        if (!generator._sources.has(sourceRelative)) {
          generator._sources.add(sourceRelative);
        }
        var content = aSourceMapConsumer.sourceContentFor(sourceFile);
        if (content != null) {
          generator.setSourceContent(sourceFile, content);
        }
      });
      return generator;
    };
    SourceMapGenerator.prototype.addMapping = function SourceMapGenerator_addMapping(aArgs) {
      var generated = util.getArg(aArgs, "generated");
      var original = util.getArg(aArgs, "original", null);
      var source = util.getArg(aArgs, "source", null);
      var name = util.getArg(aArgs, "name", null);
      if (!this._skipValidation) {
        this._validateMapping(generated, original, source, name);
      }
      if (source != null) {
        source = String(source);
        if (!this._sources.has(source)) {
          this._sources.add(source);
        }
      }
      if (name != null) {
        name = String(name);
        if (!this._names.has(name)) {
          this._names.add(name);
        }
      }
      this._mappings.add({
        generatedLine: generated.line,
        generatedColumn: generated.column,
        originalLine: original != null && original.line,
        originalColumn: original != null && original.column,
        source,
        name
      });
    };
    SourceMapGenerator.prototype.setSourceContent = function SourceMapGenerator_setSourceContent(aSourceFile, aSourceContent) {
      var source = aSourceFile;
      if (this._sourceRoot != null) {
        source = util.relative(this._sourceRoot, source);
      }
      if (aSourceContent != null) {
        if (!this._sourcesContents) {
          this._sourcesContents = /* @__PURE__ */ Object.create(null);
        }
        this._sourcesContents[util.toSetString(source)] = aSourceContent;
      } else if (this._sourcesContents) {
        delete this._sourcesContents[util.toSetString(source)];
        if (Object.keys(this._sourcesContents).length === 0) {
          this._sourcesContents = null;
        }
      }
    };
    SourceMapGenerator.prototype.applySourceMap = function SourceMapGenerator_applySourceMap(aSourceMapConsumer, aSourceFile, aSourceMapPath) {
      var sourceFile = aSourceFile;
      if (aSourceFile == null) {
        if (aSourceMapConsumer.file == null) {
          throw new Error(
            `SourceMapGenerator.prototype.applySourceMap requires either an explicit source file, or the source map's "file" property. Both were omitted.`
          );
        }
        sourceFile = aSourceMapConsumer.file;
      }
      var sourceRoot = this._sourceRoot;
      if (sourceRoot != null) {
        sourceFile = util.relative(sourceRoot, sourceFile);
      }
      var newSources = new ArraySet();
      var newNames = new ArraySet();
      this._mappings.unsortedForEach(function(mapping) {
        if (mapping.source === sourceFile && mapping.originalLine != null) {
          var original = aSourceMapConsumer.originalPositionFor({
            line: mapping.originalLine,
            column: mapping.originalColumn
          });
          if (original.source != null) {
            mapping.source = original.source;
            if (aSourceMapPath != null) {
              mapping.source = util.join(aSourceMapPath, mapping.source);
            }
            if (sourceRoot != null) {
              mapping.source = util.relative(sourceRoot, mapping.source);
            }
            mapping.originalLine = original.line;
            mapping.originalColumn = original.column;
            if (original.name != null) {
              mapping.name = original.name;
            }
          }
        }
        var source = mapping.source;
        if (source != null && !newSources.has(source)) {
          newSources.add(source);
        }
        var name = mapping.name;
        if (name != null && !newNames.has(name)) {
          newNames.add(name);
        }
      }, this);
      this._sources = newSources;
      this._names = newNames;
      aSourceMapConsumer.sources.forEach(function(sourceFile2) {
        var content = aSourceMapConsumer.sourceContentFor(sourceFile2);
        if (content != null) {
          if (aSourceMapPath != null) {
            sourceFile2 = util.join(aSourceMapPath, sourceFile2);
          }
          if (sourceRoot != null) {
            sourceFile2 = util.relative(sourceRoot, sourceFile2);
          }
          this.setSourceContent(sourceFile2, content);
        }
      }, this);
    };
    SourceMapGenerator.prototype._validateMapping = function SourceMapGenerator_validateMapping(aGenerated, aOriginal, aSource, aName) {
      if (aOriginal && typeof aOriginal.line !== "number" && typeof aOriginal.column !== "number") {
        throw new Error(
          "original.line and original.column are not numbers -- you probably meant to omit the original mapping entirely and only map the generated position. If so, pass null for the original mapping instead of an object with empty or null values."
        );
      }
      if (aGenerated && "line" in aGenerated && "column" in aGenerated && aGenerated.line > 0 && aGenerated.column >= 0 && !aOriginal && !aSource && !aName) {
        return;
      } else if (aGenerated && "line" in aGenerated && "column" in aGenerated && aOriginal && "line" in aOriginal && "column" in aOriginal && aGenerated.line > 0 && aGenerated.column >= 0 && aOriginal.line > 0 && aOriginal.column >= 0 && aSource) {
        return;
      } else {
        throw new Error("Invalid mapping: " + JSON.stringify({
          generated: aGenerated,
          source: aSource,
          original: aOriginal,
          name: aName
        }));
      }
    };
    SourceMapGenerator.prototype._serializeMappings = function SourceMapGenerator_serializeMappings() {
      var previousGeneratedColumn = 0;
      var previousGeneratedLine = 1;
      var previousOriginalColumn = 0;
      var previousOriginalLine = 0;
      var previousName = 0;
      var previousSource = 0;
      var result = "";
      var next;
      var mapping;
      var nameIdx;
      var sourceIdx;
      var mappings = this._mappings.toArray();
      for (var i = 0, len = mappings.length; i < len; i++) {
        mapping = mappings[i];
        next = "";
        if (mapping.generatedLine !== previousGeneratedLine) {
          previousGeneratedColumn = 0;
          while (mapping.generatedLine !== previousGeneratedLine) {
            next += ";";
            previousGeneratedLine++;
          }
        } else {
          if (i > 0) {
            if (!util.compareByGeneratedPositionsInflated(mapping, mappings[i - 1])) {
              continue;
            }
            next += ",";
          }
        }
        next += base64VLQ.encode(mapping.generatedColumn - previousGeneratedColumn);
        previousGeneratedColumn = mapping.generatedColumn;
        if (mapping.source != null) {
          sourceIdx = this._sources.indexOf(mapping.source);
          next += base64VLQ.encode(sourceIdx - previousSource);
          previousSource = sourceIdx;
          next += base64VLQ.encode(mapping.originalLine - 1 - previousOriginalLine);
          previousOriginalLine = mapping.originalLine - 1;
          next += base64VLQ.encode(mapping.originalColumn - previousOriginalColumn);
          previousOriginalColumn = mapping.originalColumn;
          if (mapping.name != null) {
            nameIdx = this._names.indexOf(mapping.name);
            next += base64VLQ.encode(nameIdx - previousName);
            previousName = nameIdx;
          }
        }
        result += next;
      }
      return result;
    };
    SourceMapGenerator.prototype._generateSourcesContent = function SourceMapGenerator_generateSourcesContent(aSources, aSourceRoot) {
      return aSources.map(function(source) {
        if (!this._sourcesContents) {
          return null;
        }
        if (aSourceRoot != null) {
          source = util.relative(aSourceRoot, source);
        }
        var key = util.toSetString(source);
        return Object.prototype.hasOwnProperty.call(this._sourcesContents, key) ? this._sourcesContents[key] : null;
      }, this);
    };
    SourceMapGenerator.prototype.toJSON = function SourceMapGenerator_toJSON() {
      var map = {
        version: this._version,
        sources: this._sources.toArray(),
        names: this._names.toArray(),
        mappings: this._serializeMappings()
      };
      if (this._file != null) {
        map.file = this._file;
      }
      if (this._sourceRoot != null) {
        map.sourceRoot = this._sourceRoot;
      }
      if (this._sourcesContents) {
        map.sourcesContent = this._generateSourcesContent(map.sources, map.sourceRoot);
      }
      return map;
    };
    SourceMapGenerator.prototype.toString = function SourceMapGenerator_toString() {
      return JSON.stringify(this.toJSON());
    };
    exports2.SourceMapGenerator = SourceMapGenerator;
  }
});

// node_modules/source-map/lib/binary-search.js
var require_binary_search = __commonJS({
  "node_modules/source-map/lib/binary-search.js"(exports2) {
    exports2.GREATEST_LOWER_BOUND = 1;
    exports2.LEAST_UPPER_BOUND = 2;
    function recursiveSearch(aLow, aHigh, aNeedle, aHaystack, aCompare, aBias) {
      var mid = Math.floor((aHigh - aLow) / 2) + aLow;
      var cmp = aCompare(aNeedle, aHaystack[mid], true);
      if (cmp === 0) {
        return mid;
      } else if (cmp > 0) {
        if (aHigh - mid > 1) {
          return recursiveSearch(mid, aHigh, aNeedle, aHaystack, aCompare, aBias);
        }
        if (aBias == exports2.LEAST_UPPER_BOUND) {
          return aHigh < aHaystack.length ? aHigh : -1;
        } else {
          return mid;
        }
      } else {
        if (mid - aLow > 1) {
          return recursiveSearch(aLow, mid, aNeedle, aHaystack, aCompare, aBias);
        }
        if (aBias == exports2.LEAST_UPPER_BOUND) {
          return mid;
        } else {
          return aLow < 0 ? -1 : aLow;
        }
      }
    }
    exports2.search = function search(aNeedle, aHaystack, aCompare, aBias) {
      if (aHaystack.length === 0) {
        return -1;
      }
      var index = recursiveSearch(
        -1,
        aHaystack.length,
        aNeedle,
        aHaystack,
        aCompare,
        aBias || exports2.GREATEST_LOWER_BOUND
      );
      if (index < 0) {
        return -1;
      }
      while (index - 1 >= 0) {
        if (aCompare(aHaystack[index], aHaystack[index - 1], true) !== 0) {
          break;
        }
        --index;
      }
      return index;
    };
  }
});

// node_modules/source-map/lib/quick-sort.js
var require_quick_sort = __commonJS({
  "node_modules/source-map/lib/quick-sort.js"(exports2) {
    function swap(ary, x, y) {
      var temp = ary[x];
      ary[x] = ary[y];
      ary[y] = temp;
    }
    function randomIntInRange(low, high) {
      return Math.round(low + Math.random() * (high - low));
    }
    function doQuickSort(ary, comparator, p, r) {
      if (p < r) {
        var pivotIndex = randomIntInRange(p, r);
        var i = p - 1;
        swap(ary, pivotIndex, r);
        var pivot = ary[r];
        for (var j = p; j < r; j++) {
          if (comparator(ary[j], pivot) <= 0) {
            i += 1;
            swap(ary, i, j);
          }
        }
        swap(ary, i + 1, j);
        var q = i + 1;
        doQuickSort(ary, comparator, p, q - 1);
        doQuickSort(ary, comparator, q + 1, r);
      }
    }
    exports2.quickSort = function(ary, comparator) {
      doQuickSort(ary, comparator, 0, ary.length - 1);
    };
  }
});

// node_modules/source-map/lib/source-map-consumer.js
var require_source_map_consumer = __commonJS({
  "node_modules/source-map/lib/source-map-consumer.js"(exports2) {
    var util = require_util();
    var binarySearch = require_binary_search();
    var ArraySet = require_array_set().ArraySet;
    var base64VLQ = require_base64_vlq();
    var quickSort = require_quick_sort().quickSort;
    function SourceMapConsumer(aSourceMap, aSourceMapURL) {
      var sourceMap = aSourceMap;
      if (typeof aSourceMap === "string") {
        sourceMap = util.parseSourceMapInput(aSourceMap);
      }
      return sourceMap.sections != null ? new IndexedSourceMapConsumer(sourceMap, aSourceMapURL) : new BasicSourceMapConsumer(sourceMap, aSourceMapURL);
    }
    SourceMapConsumer.fromSourceMap = function(aSourceMap, aSourceMapURL) {
      return BasicSourceMapConsumer.fromSourceMap(aSourceMap, aSourceMapURL);
    };
    SourceMapConsumer.prototype._version = 3;
    SourceMapConsumer.prototype.__generatedMappings = null;
    Object.defineProperty(SourceMapConsumer.prototype, "_generatedMappings", {
      configurable: true,
      enumerable: true,
      get: function() {
        if (!this.__generatedMappings) {
          this._parseMappings(this._mappings, this.sourceRoot);
        }
        return this.__generatedMappings;
      }
    });
    SourceMapConsumer.prototype.__originalMappings = null;
    Object.defineProperty(SourceMapConsumer.prototype, "_originalMappings", {
      configurable: true,
      enumerable: true,
      get: function() {
        if (!this.__originalMappings) {
          this._parseMappings(this._mappings, this.sourceRoot);
        }
        return this.__originalMappings;
      }
    });
    SourceMapConsumer.prototype._charIsMappingSeparator = function SourceMapConsumer_charIsMappingSeparator(aStr, index) {
      var c = aStr.charAt(index);
      return c === ";" || c === ",";
    };
    SourceMapConsumer.prototype._parseMappings = function SourceMapConsumer_parseMappings(aStr, aSourceRoot) {
      throw new Error("Subclasses must implement _parseMappings");
    };
    SourceMapConsumer.GENERATED_ORDER = 1;
    SourceMapConsumer.ORIGINAL_ORDER = 2;
    SourceMapConsumer.GREATEST_LOWER_BOUND = 1;
    SourceMapConsumer.LEAST_UPPER_BOUND = 2;
    SourceMapConsumer.prototype.eachMapping = function SourceMapConsumer_eachMapping(aCallback, aContext, aOrder) {
      var context = aContext || null;
      var order = aOrder || SourceMapConsumer.GENERATED_ORDER;
      var mappings;
      switch (order) {
        case SourceMapConsumer.GENERATED_ORDER:
          mappings = this._generatedMappings;
          break;
        case SourceMapConsumer.ORIGINAL_ORDER:
          mappings = this._originalMappings;
          break;
        default:
          throw new Error("Unknown order of iteration.");
      }
      var sourceRoot = this.sourceRoot;
      mappings.map(function(mapping) {
        var source = mapping.source === null ? null : this._sources.at(mapping.source);
        source = util.computeSourceURL(sourceRoot, source, this._sourceMapURL);
        return {
          source,
          generatedLine: mapping.generatedLine,
          generatedColumn: mapping.generatedColumn,
          originalLine: mapping.originalLine,
          originalColumn: mapping.originalColumn,
          name: mapping.name === null ? null : this._names.at(mapping.name)
        };
      }, this).forEach(aCallback, context);
    };
    SourceMapConsumer.prototype.allGeneratedPositionsFor = function SourceMapConsumer_allGeneratedPositionsFor(aArgs) {
      var line = util.getArg(aArgs, "line");
      var needle = {
        source: util.getArg(aArgs, "source"),
        originalLine: line,
        originalColumn: util.getArg(aArgs, "column", 0)
      };
      needle.source = this._findSourceIndex(needle.source);
      if (needle.source < 0) {
        return [];
      }
      var mappings = [];
      var index = this._findMapping(
        needle,
        this._originalMappings,
        "originalLine",
        "originalColumn",
        util.compareByOriginalPositions,
        binarySearch.LEAST_UPPER_BOUND
      );
      if (index >= 0) {
        var mapping = this._originalMappings[index];
        if (aArgs.column === void 0) {
          var originalLine = mapping.originalLine;
          while (mapping && mapping.originalLine === originalLine) {
            mappings.push({
              line: util.getArg(mapping, "generatedLine", null),
              column: util.getArg(mapping, "generatedColumn", null),
              lastColumn: util.getArg(mapping, "lastGeneratedColumn", null)
            });
            mapping = this._originalMappings[++index];
          }
        } else {
          var originalColumn = mapping.originalColumn;
          while (mapping && mapping.originalLine === line && mapping.originalColumn == originalColumn) {
            mappings.push({
              line: util.getArg(mapping, "generatedLine", null),
              column: util.getArg(mapping, "generatedColumn", null),
              lastColumn: util.getArg(mapping, "lastGeneratedColumn", null)
            });
            mapping = this._originalMappings[++index];
          }
        }
      }
      return mappings;
    };
    exports2.SourceMapConsumer = SourceMapConsumer;
    function BasicSourceMapConsumer(aSourceMap, aSourceMapURL) {
      var sourceMap = aSourceMap;
      if (typeof aSourceMap === "string") {
        sourceMap = util.parseSourceMapInput(aSourceMap);
      }
      var version = util.getArg(sourceMap, "version");
      var sources = util.getArg(sourceMap, "sources");
      var names = util.getArg(sourceMap, "names", []);
      var sourceRoot = util.getArg(sourceMap, "sourceRoot", null);
      var sourcesContent = util.getArg(sourceMap, "sourcesContent", null);
      var mappings = util.getArg(sourceMap, "mappings");
      var file = util.getArg(sourceMap, "file", null);
      if (version != this._version) {
        throw new Error("Unsupported version: " + version);
      }
      if (sourceRoot) {
        sourceRoot = util.normalize(sourceRoot);
      }
      sources = sources.map(String).map(util.normalize).map(function(source) {
        return sourceRoot && util.isAbsolute(sourceRoot) && util.isAbsolute(source) ? util.relative(sourceRoot, source) : source;
      });
      this._names = ArraySet.fromArray(names.map(String), true);
      this._sources = ArraySet.fromArray(sources, true);
      this._absoluteSources = this._sources.toArray().map(function(s) {
        return util.computeSourceURL(sourceRoot, s, aSourceMapURL);
      });
      this.sourceRoot = sourceRoot;
      this.sourcesContent = sourcesContent;
      this._mappings = mappings;
      this._sourceMapURL = aSourceMapURL;
      this.file = file;
    }
    BasicSourceMapConsumer.prototype = Object.create(SourceMapConsumer.prototype);
    BasicSourceMapConsumer.prototype.consumer = SourceMapConsumer;
    BasicSourceMapConsumer.prototype._findSourceIndex = function(aSource) {
      var relativeSource = aSource;
      if (this.sourceRoot != null) {
        relativeSource = util.relative(this.sourceRoot, relativeSource);
      }
      if (this._sources.has(relativeSource)) {
        return this._sources.indexOf(relativeSource);
      }
      var i;
      for (i = 0; i < this._absoluteSources.length; ++i) {
        if (this._absoluteSources[i] == aSource) {
          return i;
        }
      }
      return -1;
    };
    BasicSourceMapConsumer.fromSourceMap = function SourceMapConsumer_fromSourceMap(aSourceMap, aSourceMapURL) {
      var smc = Object.create(BasicSourceMapConsumer.prototype);
      var names = smc._names = ArraySet.fromArray(aSourceMap._names.toArray(), true);
      var sources = smc._sources = ArraySet.fromArray(aSourceMap._sources.toArray(), true);
      smc.sourceRoot = aSourceMap._sourceRoot;
      smc.sourcesContent = aSourceMap._generateSourcesContent(
        smc._sources.toArray(),
        smc.sourceRoot
      );
      smc.file = aSourceMap._file;
      smc._sourceMapURL = aSourceMapURL;
      smc._absoluteSources = smc._sources.toArray().map(function(s) {
        return util.computeSourceURL(smc.sourceRoot, s, aSourceMapURL);
      });
      var generatedMappings = aSourceMap._mappings.toArray().slice();
      var destGeneratedMappings = smc.__generatedMappings = [];
      var destOriginalMappings = smc.__originalMappings = [];
      for (var i = 0, length = generatedMappings.length; i < length; i++) {
        var srcMapping = generatedMappings[i];
        var destMapping = new Mapping();
        destMapping.generatedLine = srcMapping.generatedLine;
        destMapping.generatedColumn = srcMapping.generatedColumn;
        if (srcMapping.source) {
          destMapping.source = sources.indexOf(srcMapping.source);
          destMapping.originalLine = srcMapping.originalLine;
          destMapping.originalColumn = srcMapping.originalColumn;
          if (srcMapping.name) {
            destMapping.name = names.indexOf(srcMapping.name);
          }
          destOriginalMappings.push(destMapping);
        }
        destGeneratedMappings.push(destMapping);
      }
      quickSort(smc.__originalMappings, util.compareByOriginalPositions);
      return smc;
    };
    BasicSourceMapConsumer.prototype._version = 3;
    Object.defineProperty(BasicSourceMapConsumer.prototype, "sources", {
      get: function() {
        return this._absoluteSources.slice();
      }
    });
    function Mapping() {
      this.generatedLine = 0;
      this.generatedColumn = 0;
      this.source = null;
      this.originalLine = null;
      this.originalColumn = null;
      this.name = null;
    }
    BasicSourceMapConsumer.prototype._parseMappings = function SourceMapConsumer_parseMappings(aStr, aSourceRoot) {
      var generatedLine = 1;
      var previousGeneratedColumn = 0;
      var previousOriginalLine = 0;
      var previousOriginalColumn = 0;
      var previousSource = 0;
      var previousName = 0;
      var length = aStr.length;
      var index = 0;
      var cachedSegments = {};
      var temp = {};
      var originalMappings = [];
      var generatedMappings = [];
      var mapping, str, segment, end, value;
      while (index < length) {
        if (aStr.charAt(index) === ";") {
          generatedLine++;
          index++;
          previousGeneratedColumn = 0;
        } else if (aStr.charAt(index) === ",") {
          index++;
        } else {
          mapping = new Mapping();
          mapping.generatedLine = generatedLine;
          for (end = index; end < length; end++) {
            if (this._charIsMappingSeparator(aStr, end)) {
              break;
            }
          }
          str = aStr.slice(index, end);
          segment = cachedSegments[str];
          if (segment) {
            index += str.length;
          } else {
            segment = [];
            while (index < end) {
              base64VLQ.decode(aStr, index, temp);
              value = temp.value;
              index = temp.rest;
              segment.push(value);
            }
            if (segment.length === 2) {
              throw new Error("Found a source, but no line and column");
            }
            if (segment.length === 3) {
              throw new Error("Found a source and line, but no column");
            }
            cachedSegments[str] = segment;
          }
          mapping.generatedColumn = previousGeneratedColumn + segment[0];
          previousGeneratedColumn = mapping.generatedColumn;
          if (segment.length > 1) {
            mapping.source = previousSource + segment[1];
            previousSource += segment[1];
            mapping.originalLine = previousOriginalLine + segment[2];
            previousOriginalLine = mapping.originalLine;
            mapping.originalLine += 1;
            mapping.originalColumn = previousOriginalColumn + segment[3];
            previousOriginalColumn = mapping.originalColumn;
            if (segment.length > 4) {
              mapping.name = previousName + segment[4];
              previousName += segment[4];
            }
          }
          generatedMappings.push(mapping);
          if (typeof mapping.originalLine === "number") {
            originalMappings.push(mapping);
          }
        }
      }
      quickSort(generatedMappings, util.compareByGeneratedPositionsDeflated);
      this.__generatedMappings = generatedMappings;
      quickSort(originalMappings, util.compareByOriginalPositions);
      this.__originalMappings = originalMappings;
    };
    BasicSourceMapConsumer.prototype._findMapping = function SourceMapConsumer_findMapping(aNeedle, aMappings, aLineName, aColumnName, aComparator, aBias) {
      if (aNeedle[aLineName] <= 0) {
        throw new TypeError("Line must be greater than or equal to 1, got " + aNeedle[aLineName]);
      }
      if (aNeedle[aColumnName] < 0) {
        throw new TypeError("Column must be greater than or equal to 0, got " + aNeedle[aColumnName]);
      }
      return binarySearch.search(aNeedle, aMappings, aComparator, aBias);
    };
    BasicSourceMapConsumer.prototype.computeColumnSpans = function SourceMapConsumer_computeColumnSpans() {
      for (var index = 0; index < this._generatedMappings.length; ++index) {
        var mapping = this._generatedMappings[index];
        if (index + 1 < this._generatedMappings.length) {
          var nextMapping = this._generatedMappings[index + 1];
          if (mapping.generatedLine === nextMapping.generatedLine) {
            mapping.lastGeneratedColumn = nextMapping.generatedColumn - 1;
            continue;
          }
        }
        mapping.lastGeneratedColumn = Infinity;
      }
    };
    BasicSourceMapConsumer.prototype.originalPositionFor = function SourceMapConsumer_originalPositionFor(aArgs) {
      var needle = {
        generatedLine: util.getArg(aArgs, "line"),
        generatedColumn: util.getArg(aArgs, "column")
      };
      var index = this._findMapping(
        needle,
        this._generatedMappings,
        "generatedLine",
        "generatedColumn",
        util.compareByGeneratedPositionsDeflated,
        util.getArg(aArgs, "bias", SourceMapConsumer.GREATEST_LOWER_BOUND)
      );
      if (index >= 0) {
        var mapping = this._generatedMappings[index];
        if (mapping.generatedLine === needle.generatedLine) {
          var source = util.getArg(mapping, "source", null);
          if (source !== null) {
            source = this._sources.at(source);
            source = util.computeSourceURL(this.sourceRoot, source, this._sourceMapURL);
          }
          var name = util.getArg(mapping, "name", null);
          if (name !== null) {
            name = this._names.at(name);
          }
          return {
            source,
            line: util.getArg(mapping, "originalLine", null),
            column: util.getArg(mapping, "originalColumn", null),
            name
          };
        }
      }
      return {
        source: null,
        line: null,
        column: null,
        name: null
      };
    };
    BasicSourceMapConsumer.prototype.hasContentsOfAllSources = function BasicSourceMapConsumer_hasContentsOfAllSources() {
      if (!this.sourcesContent) {
        return false;
      }
      return this.sourcesContent.length >= this._sources.size() && !this.sourcesContent.some(function(sc) {
        return sc == null;
      });
    };
    BasicSourceMapConsumer.prototype.sourceContentFor = function SourceMapConsumer_sourceContentFor(aSource, nullOnMissing) {
      if (!this.sourcesContent) {
        return null;
      }
      var index = this._findSourceIndex(aSource);
      if (index >= 0) {
        return this.sourcesContent[index];
      }
      var relativeSource = aSource;
      if (this.sourceRoot != null) {
        relativeSource = util.relative(this.sourceRoot, relativeSource);
      }
      var url;
      if (this.sourceRoot != null && (url = util.urlParse(this.sourceRoot))) {
        var fileUriAbsPath = relativeSource.replace(/^file:\/\//, "");
        if (url.scheme == "file" && this._sources.has(fileUriAbsPath)) {
          return this.sourcesContent[this._sources.indexOf(fileUriAbsPath)];
        }
        if ((!url.path || url.path == "/") && this._sources.has("/" + relativeSource)) {
          return this.sourcesContent[this._sources.indexOf("/" + relativeSource)];
        }
      }
      if (nullOnMissing) {
        return null;
      } else {
        throw new Error('"' + relativeSource + '" is not in the SourceMap.');
      }
    };
    BasicSourceMapConsumer.prototype.generatedPositionFor = function SourceMapConsumer_generatedPositionFor(aArgs) {
      var source = util.getArg(aArgs, "source");
      source = this._findSourceIndex(source);
      if (source < 0) {
        return {
          line: null,
          column: null,
          lastColumn: null
        };
      }
      var needle = {
        source,
        originalLine: util.getArg(aArgs, "line"),
        originalColumn: util.getArg(aArgs, "column")
      };
      var index = this._findMapping(
        needle,
        this._originalMappings,
        "originalLine",
        "originalColumn",
        util.compareByOriginalPositions,
        util.getArg(aArgs, "bias", SourceMapConsumer.GREATEST_LOWER_BOUND)
      );
      if (index >= 0) {
        var mapping = this._originalMappings[index];
        if (mapping.source === needle.source) {
          return {
            line: util.getArg(mapping, "generatedLine", null),
            column: util.getArg(mapping, "generatedColumn", null),
            lastColumn: util.getArg(mapping, "lastGeneratedColumn", null)
          };
        }
      }
      return {
        line: null,
        column: null,
        lastColumn: null
      };
    };
    exports2.BasicSourceMapConsumer = BasicSourceMapConsumer;
    function IndexedSourceMapConsumer(aSourceMap, aSourceMapURL) {
      var sourceMap = aSourceMap;
      if (typeof aSourceMap === "string") {
        sourceMap = util.parseSourceMapInput(aSourceMap);
      }
      var version = util.getArg(sourceMap, "version");
      var sections = util.getArg(sourceMap, "sections");
      if (version != this._version) {
        throw new Error("Unsupported version: " + version);
      }
      this._sources = new ArraySet();
      this._names = new ArraySet();
      var lastOffset = {
        line: -1,
        column: 0
      };
      this._sections = sections.map(function(s) {
        if (s.url) {
          throw new Error("Support for url field in sections not implemented.");
        }
        var offset = util.getArg(s, "offset");
        var offsetLine = util.getArg(offset, "line");
        var offsetColumn = util.getArg(offset, "column");
        if (offsetLine < lastOffset.line || offsetLine === lastOffset.line && offsetColumn < lastOffset.column) {
          throw new Error("Section offsets must be ordered and non-overlapping.");
        }
        lastOffset = offset;
        return {
          generatedOffset: {
            // The offset fields are 0-based, but we use 1-based indices when
            // encoding/decoding from VLQ.
            generatedLine: offsetLine + 1,
            generatedColumn: offsetColumn + 1
          },
          consumer: new SourceMapConsumer(util.getArg(s, "map"), aSourceMapURL)
        };
      });
    }
    IndexedSourceMapConsumer.prototype = Object.create(SourceMapConsumer.prototype);
    IndexedSourceMapConsumer.prototype.constructor = SourceMapConsumer;
    IndexedSourceMapConsumer.prototype._version = 3;
    Object.defineProperty(IndexedSourceMapConsumer.prototype, "sources", {
      get: function() {
        var sources = [];
        for (var i = 0; i < this._sections.length; i++) {
          for (var j = 0; j < this._sections[i].consumer.sources.length; j++) {
            sources.push(this._sections[i].consumer.sources[j]);
          }
        }
        return sources;
      }
    });
    IndexedSourceMapConsumer.prototype.originalPositionFor = function IndexedSourceMapConsumer_originalPositionFor(aArgs) {
      var needle = {
        generatedLine: util.getArg(aArgs, "line"),
        generatedColumn: util.getArg(aArgs, "column")
      };
      var sectionIndex = binarySearch.search(
        needle,
        this._sections,
        function(needle2, section2) {
          var cmp = needle2.generatedLine - section2.generatedOffset.generatedLine;
          if (cmp) {
            return cmp;
          }
          return needle2.generatedColumn - section2.generatedOffset.generatedColumn;
        }
      );
      var section = this._sections[sectionIndex];
      if (!section) {
        return {
          source: null,
          line: null,
          column: null,
          name: null
        };
      }
      return section.consumer.originalPositionFor({
        line: needle.generatedLine - (section.generatedOffset.generatedLine - 1),
        column: needle.generatedColumn - (section.generatedOffset.generatedLine === needle.generatedLine ? section.generatedOffset.generatedColumn - 1 : 0),
        bias: aArgs.bias
      });
    };
    IndexedSourceMapConsumer.prototype.hasContentsOfAllSources = function IndexedSourceMapConsumer_hasContentsOfAllSources() {
      return this._sections.every(function(s) {
        return s.consumer.hasContentsOfAllSources();
      });
    };
    IndexedSourceMapConsumer.prototype.sourceContentFor = function IndexedSourceMapConsumer_sourceContentFor(aSource, nullOnMissing) {
      for (var i = 0; i < this._sections.length; i++) {
        var section = this._sections[i];
        var content = section.consumer.sourceContentFor(aSource, true);
        if (content) {
          return content;
        }
      }
      if (nullOnMissing) {
        return null;
      } else {
        throw new Error('"' + aSource + '" is not in the SourceMap.');
      }
    };
    IndexedSourceMapConsumer.prototype.generatedPositionFor = function IndexedSourceMapConsumer_generatedPositionFor(aArgs) {
      for (var i = 0; i < this._sections.length; i++) {
        var section = this._sections[i];
        if (section.consumer._findSourceIndex(util.getArg(aArgs, "source")) === -1) {
          continue;
        }
        var generatedPosition = section.consumer.generatedPositionFor(aArgs);
        if (generatedPosition) {
          var ret = {
            line: generatedPosition.line + (section.generatedOffset.generatedLine - 1),
            column: generatedPosition.column + (section.generatedOffset.generatedLine === generatedPosition.line ? section.generatedOffset.generatedColumn - 1 : 0)
          };
          return ret;
        }
      }
      return {
        line: null,
        column: null
      };
    };
    IndexedSourceMapConsumer.prototype._parseMappings = function IndexedSourceMapConsumer_parseMappings(aStr, aSourceRoot) {
      this.__generatedMappings = [];
      this.__originalMappings = [];
      for (var i = 0; i < this._sections.length; i++) {
        var section = this._sections[i];
        var sectionMappings = section.consumer._generatedMappings;
        for (var j = 0; j < sectionMappings.length; j++) {
          var mapping = sectionMappings[j];
          var source = section.consumer._sources.at(mapping.source);
          source = util.computeSourceURL(section.consumer.sourceRoot, source, this._sourceMapURL);
          this._sources.add(source);
          source = this._sources.indexOf(source);
          var name = null;
          if (mapping.name) {
            name = section.consumer._names.at(mapping.name);
            this._names.add(name);
            name = this._names.indexOf(name);
          }
          var adjustedMapping = {
            source,
            generatedLine: mapping.generatedLine + (section.generatedOffset.generatedLine - 1),
            generatedColumn: mapping.generatedColumn + (section.generatedOffset.generatedLine === mapping.generatedLine ? section.generatedOffset.generatedColumn - 1 : 0),
            originalLine: mapping.originalLine,
            originalColumn: mapping.originalColumn,
            name
          };
          this.__generatedMappings.push(adjustedMapping);
          if (typeof adjustedMapping.originalLine === "number") {
            this.__originalMappings.push(adjustedMapping);
          }
        }
      }
      quickSort(this.__generatedMappings, util.compareByGeneratedPositionsDeflated);
      quickSort(this.__originalMappings, util.compareByOriginalPositions);
    };
    exports2.IndexedSourceMapConsumer = IndexedSourceMapConsumer;
  }
});

// node_modules/source-map/lib/source-node.js
var require_source_node = __commonJS({
  "node_modules/source-map/lib/source-node.js"(exports2) {
    var SourceMapGenerator = require_source_map_generator().SourceMapGenerator;
    var util = require_util();
    var REGEX_NEWLINE = /(\r?\n)/;
    var NEWLINE_CODE = 10;
    var isSourceNode = "$$$isSourceNode$$$";
    function SourceNode(aLine, aColumn, aSource, aChunks, aName) {
      this.children = [];
      this.sourceContents = {};
      this.line = aLine == null ? null : aLine;
      this.column = aColumn == null ? null : aColumn;
      this.source = aSource == null ? null : aSource;
      this.name = aName == null ? null : aName;
      this[isSourceNode] = true;
      if (aChunks != null) this.add(aChunks);
    }
    SourceNode.fromStringWithSourceMap = function SourceNode_fromStringWithSourceMap(aGeneratedCode, aSourceMapConsumer, aRelativePath) {
      var node = new SourceNode();
      var remainingLines = aGeneratedCode.split(REGEX_NEWLINE);
      var remainingLinesIndex = 0;
      var shiftNextLine = function() {
        var lineContents = getNextLine();
        var newLine = getNextLine() || "";
        return lineContents + newLine;
        function getNextLine() {
          return remainingLinesIndex < remainingLines.length ? remainingLines[remainingLinesIndex++] : void 0;
        }
      };
      var lastGeneratedLine = 1, lastGeneratedColumn = 0;
      var lastMapping = null;
      aSourceMapConsumer.eachMapping(function(mapping) {
        if (lastMapping !== null) {
          if (lastGeneratedLine < mapping.generatedLine) {
            addMappingWithCode(lastMapping, shiftNextLine());
            lastGeneratedLine++;
            lastGeneratedColumn = 0;
          } else {
            var nextLine = remainingLines[remainingLinesIndex] || "";
            var code = nextLine.substr(0, mapping.generatedColumn - lastGeneratedColumn);
            remainingLines[remainingLinesIndex] = nextLine.substr(mapping.generatedColumn - lastGeneratedColumn);
            lastGeneratedColumn = mapping.generatedColumn;
            addMappingWithCode(lastMapping, code);
            lastMapping = mapping;
            return;
          }
        }
        while (lastGeneratedLine < mapping.generatedLine) {
          node.add(shiftNextLine());
          lastGeneratedLine++;
        }
        if (lastGeneratedColumn < mapping.generatedColumn) {
          var nextLine = remainingLines[remainingLinesIndex] || "";
          node.add(nextLine.substr(0, mapping.generatedColumn));
          remainingLines[remainingLinesIndex] = nextLine.substr(mapping.generatedColumn);
          lastGeneratedColumn = mapping.generatedColumn;
        }
        lastMapping = mapping;
      }, this);
      if (remainingLinesIndex < remainingLines.length) {
        if (lastMapping) {
          addMappingWithCode(lastMapping, shiftNextLine());
        }
        node.add(remainingLines.splice(remainingLinesIndex).join(""));
      }
      aSourceMapConsumer.sources.forEach(function(sourceFile) {
        var content = aSourceMapConsumer.sourceContentFor(sourceFile);
        if (content != null) {
          if (aRelativePath != null) {
            sourceFile = util.join(aRelativePath, sourceFile);
          }
          node.setSourceContent(sourceFile, content);
        }
      });
      return node;
      function addMappingWithCode(mapping, code) {
        if (mapping === null || mapping.source === void 0) {
          node.add(code);
        } else {
          var source = aRelativePath ? util.join(aRelativePath, mapping.source) : mapping.source;
          node.add(new SourceNode(
            mapping.originalLine,
            mapping.originalColumn,
            source,
            code,
            mapping.name
          ));
        }
      }
    };
    SourceNode.prototype.add = function SourceNode_add(aChunk) {
      if (Array.isArray(aChunk)) {
        aChunk.forEach(function(chunk) {
          this.add(chunk);
        }, this);
      } else if (aChunk[isSourceNode] || typeof aChunk === "string") {
        if (aChunk) {
          this.children.push(aChunk);
        }
      } else {
        throw new TypeError(
          "Expected a SourceNode, string, or an array of SourceNodes and strings. Got " + aChunk
        );
      }
      return this;
    };
    SourceNode.prototype.prepend = function SourceNode_prepend(aChunk) {
      if (Array.isArray(aChunk)) {
        for (var i = aChunk.length - 1; i >= 0; i--) {
          this.prepend(aChunk[i]);
        }
      } else if (aChunk[isSourceNode] || typeof aChunk === "string") {
        this.children.unshift(aChunk);
      } else {
        throw new TypeError(
          "Expected a SourceNode, string, or an array of SourceNodes and strings. Got " + aChunk
        );
      }
      return this;
    };
    SourceNode.prototype.walk = function SourceNode_walk(aFn) {
      var chunk;
      for (var i = 0, len = this.children.length; i < len; i++) {
        chunk = this.children[i];
        if (chunk[isSourceNode]) {
          chunk.walk(aFn);
        } else {
          if (chunk !== "") {
            aFn(chunk, {
              source: this.source,
              line: this.line,
              column: this.column,
              name: this.name
            });
          }
        }
      }
    };
    SourceNode.prototype.join = function SourceNode_join(aSep) {
      var newChildren;
      var i;
      var len = this.children.length;
      if (len > 0) {
        newChildren = [];
        for (i = 0; i < len - 1; i++) {
          newChildren.push(this.children[i]);
          newChildren.push(aSep);
        }
        newChildren.push(this.children[i]);
        this.children = newChildren;
      }
      return this;
    };
    SourceNode.prototype.replaceRight = function SourceNode_replaceRight(aPattern, aReplacement) {
      var lastChild = this.children[this.children.length - 1];
      if (lastChild[isSourceNode]) {
        lastChild.replaceRight(aPattern, aReplacement);
      } else if (typeof lastChild === "string") {
        this.children[this.children.length - 1] = lastChild.replace(aPattern, aReplacement);
      } else {
        this.children.push("".replace(aPattern, aReplacement));
      }
      return this;
    };
    SourceNode.prototype.setSourceContent = function SourceNode_setSourceContent(aSourceFile, aSourceContent) {
      this.sourceContents[util.toSetString(aSourceFile)] = aSourceContent;
    };
    SourceNode.prototype.walkSourceContents = function SourceNode_walkSourceContents(aFn) {
      for (var i = 0, len = this.children.length; i < len; i++) {
        if (this.children[i][isSourceNode]) {
          this.children[i].walkSourceContents(aFn);
        }
      }
      var sources = Object.keys(this.sourceContents);
      for (var i = 0, len = sources.length; i < len; i++) {
        aFn(util.fromSetString(sources[i]), this.sourceContents[sources[i]]);
      }
    };
    SourceNode.prototype.toString = function SourceNode_toString() {
      var str = "";
      this.walk(function(chunk) {
        str += chunk;
      });
      return str;
    };
    SourceNode.prototype.toStringWithSourceMap = function SourceNode_toStringWithSourceMap(aArgs) {
      var generated = {
        code: "",
        line: 1,
        column: 0
      };
      var map = new SourceMapGenerator(aArgs);
      var sourceMappingActive = false;
      var lastOriginalSource = null;
      var lastOriginalLine = null;
      var lastOriginalColumn = null;
      var lastOriginalName = null;
      this.walk(function(chunk, original) {
        generated.code += chunk;
        if (original.source !== null && original.line !== null && original.column !== null) {
          if (lastOriginalSource !== original.source || lastOriginalLine !== original.line || lastOriginalColumn !== original.column || lastOriginalName !== original.name) {
            map.addMapping({
              source: original.source,
              original: {
                line: original.line,
                column: original.column
              },
              generated: {
                line: generated.line,
                column: generated.column
              },
              name: original.name
            });
          }
          lastOriginalSource = original.source;
          lastOriginalLine = original.line;
          lastOriginalColumn = original.column;
          lastOriginalName = original.name;
          sourceMappingActive = true;
        } else if (sourceMappingActive) {
          map.addMapping({
            generated: {
              line: generated.line,
              column: generated.column
            }
          });
          lastOriginalSource = null;
          sourceMappingActive = false;
        }
        for (var idx = 0, length = chunk.length; idx < length; idx++) {
          if (chunk.charCodeAt(idx) === NEWLINE_CODE) {
            generated.line++;
            generated.column = 0;
            if (idx + 1 === length) {
              lastOriginalSource = null;
              sourceMappingActive = false;
            } else if (sourceMappingActive) {
              map.addMapping({
                source: original.source,
                original: {
                  line: original.line,
                  column: original.column
                },
                generated: {
                  line: generated.line,
                  column: generated.column
                },
                name: original.name
              });
            }
          } else {
            generated.column++;
          }
        }
      });
      this.walkSourceContents(function(sourceFile, sourceContent) {
        map.setSourceContent(sourceFile, sourceContent);
      });
      return { code: generated.code, map };
    };
    exports2.SourceNode = SourceNode;
  }
});

// node_modules/source-map/source-map.js
var require_source_map = __commonJS({
  "node_modules/source-map/source-map.js"(exports2) {
    exports2.SourceMapGenerator = require_source_map_generator().SourceMapGenerator;
    exports2.SourceMapConsumer = require_source_map_consumer().SourceMapConsumer;
    exports2.SourceNode = require_source_node().SourceNode;
  }
});

// node_modules/buffer-from/index.js
var require_buffer_from = __commonJS({
  "node_modules/buffer-from/index.js"(exports2, module2) {
    var toString = Object.prototype.toString;
    var isModern = typeof Buffer !== "undefined" && typeof Buffer.alloc === "function" && typeof Buffer.allocUnsafe === "function" && typeof Buffer.from === "function";
    function isArrayBuffer(input) {
      return toString.call(input).slice(8, -1) === "ArrayBuffer";
    }
    function fromArrayBuffer(obj, byteOffset, length) {
      byteOffset >>>= 0;
      var maxLength = obj.byteLength - byteOffset;
      if (maxLength < 0) {
        throw new RangeError("'offset' is out of bounds");
      }
      if (length === void 0) {
        length = maxLength;
      } else {
        length >>>= 0;
        if (length > maxLength) {
          throw new RangeError("'length' is out of bounds");
        }
      }
      return isModern ? Buffer.from(obj.slice(byteOffset, byteOffset + length)) : new Buffer(new Uint8Array(obj.slice(byteOffset, byteOffset + length)));
    }
    function fromString(string, encoding) {
      if (typeof encoding !== "string" || encoding === "") {
        encoding = "utf8";
      }
      if (!Buffer.isEncoding(encoding)) {
        throw new TypeError('"encoding" must be a valid string encoding');
      }
      return isModern ? Buffer.from(string, encoding) : new Buffer(string, encoding);
    }
    function bufferFrom(value, encodingOrOffset, length) {
      if (typeof value === "number") {
        throw new TypeError('"value" argument must not be a number');
      }
      if (isArrayBuffer(value)) {
        return fromArrayBuffer(value, encodingOrOffset, length);
      }
      if (typeof value === "string") {
        return fromString(value, encodingOrOffset);
      }
      return isModern ? Buffer.from(value) : new Buffer(value);
    }
    module2.exports = bufferFrom;
  }
});

// node_modules/source-map-support/source-map-support.js
var require_source_map_support = __commonJS({
  "node_modules/source-map-support/source-map-support.js"(exports2, module2) {
    var SourceMapConsumer = require_source_map().SourceMapConsumer;
    var path = require("path");
    var fs;
    try {
      fs = require("fs");
      if (!fs.existsSync || !fs.readFileSync) {
        fs = null;
      }
    } catch (err) {
    }
    var bufferFrom = require_buffer_from();
    function dynamicRequire(mod, request) {
      return mod.require(request);
    }
    var errorFormatterInstalled = false;
    var uncaughtShimInstalled = false;
    var emptyCacheBetweenOperations = false;
    var environment = "auto";
    var fileContentsCache = {};
    var sourceMapCache = {};
    var reSourceMap = /^data:application\/json[^,]+base64,/;
    var retrieveFileHandlers = [];
    var retrieveMapHandlers = [];
    function isInBrowser() {
      if (environment === "browser")
        return true;
      if (environment === "node")
        return false;
      return typeof window !== "undefined" && typeof XMLHttpRequest === "function" && !(window.require && window.module && window.process && window.process.type === "renderer");
    }
    function hasGlobalProcessEventEmitter() {
      return typeof process === "object" && process !== null && typeof process.on === "function";
    }
    function globalProcessVersion() {
      if (typeof process === "object" && process !== null) {
        return process.version;
      } else {
        return "";
      }
    }
    function globalProcessStderr() {
      if (typeof process === "object" && process !== null) {
        return process.stderr;
      }
    }
    function globalProcessExit(code) {
      if (typeof process === "object" && process !== null && typeof process.exit === "function") {
        return process.exit(code);
      }
    }
    function handlerExec(list) {
      return function(arg) {
        for (var i = 0; i < list.length; i++) {
          var ret = list[i](arg);
          if (ret) {
            return ret;
          }
        }
        return null;
      };
    }
    var retrieveFile = handlerExec(retrieveFileHandlers);
    retrieveFileHandlers.push(function(path2) {
      path2 = path2.trim();
      if (/^file:/.test(path2)) {
        path2 = path2.replace(/file:\/\/\/(\w:)?/, function(protocol, drive) {
          return drive ? "" : (
            // file:///C:/dir/file -> C:/dir/file
            "/"
          );
        });
      }
      if (path2 in fileContentsCache) {
        return fileContentsCache[path2];
      }
      var contents = "";
      try {
        if (!fs) {
          var xhr = new XMLHttpRequest();
          xhr.open(
            "GET",
            path2,
            /** async */
            false
          );
          xhr.send(null);
          if (xhr.readyState === 4 && xhr.status === 200) {
            contents = xhr.responseText;
          }
        } else if (fs.existsSync(path2)) {
          contents = fs.readFileSync(path2, "utf8");
        }
      } catch (er) {
      }
      return fileContentsCache[path2] = contents;
    });
    function supportRelativeURL(file, url) {
      if (!file) return url;
      var dir = path.dirname(file);
      var match = /^\w+:\/\/[^\/]*/.exec(dir);
      var protocol = match ? match[0] : "";
      var startPath = dir.slice(protocol.length);
      if (protocol && /^\/\w\:/.test(startPath)) {
        protocol += "/";
        return protocol + path.resolve(dir.slice(protocol.length), url).replace(/\\/g, "/");
      }
      return protocol + path.resolve(dir.slice(protocol.length), url);
    }
    function retrieveSourceMapURL(source) {
      var fileData;
      if (isInBrowser()) {
        try {
          var xhr = new XMLHttpRequest();
          xhr.open("GET", source, false);
          xhr.send(null);
          fileData = xhr.readyState === 4 ? xhr.responseText : null;
          var sourceMapHeader = xhr.getResponseHeader("SourceMap") || xhr.getResponseHeader("X-SourceMap");
          if (sourceMapHeader) {
            return sourceMapHeader;
          }
        } catch (e) {
        }
      }
      fileData = retrieveFile(source);
      var re = /(?:\/\/[@#][\s]*sourceMappingURL=([^\s'"]+)[\s]*$)|(?:\/\*[@#][\s]*sourceMappingURL=([^\s*'"]+)[\s]*(?:\*\/)[\s]*$)/mg;
      var lastMatch, match;
      while (match = re.exec(fileData)) lastMatch = match;
      if (!lastMatch) return null;
      return lastMatch[1];
    }
    var retrieveSourceMap = handlerExec(retrieveMapHandlers);
    retrieveMapHandlers.push(function(source) {
      var sourceMappingURL = retrieveSourceMapURL(source);
      if (!sourceMappingURL) return null;
      var sourceMapData;
      if (reSourceMap.test(sourceMappingURL)) {
        var rawData = sourceMappingURL.slice(sourceMappingURL.indexOf(",") + 1);
        sourceMapData = bufferFrom(rawData, "base64").toString();
        sourceMappingURL = source;
      } else {
        sourceMappingURL = supportRelativeURL(source, sourceMappingURL);
        sourceMapData = retrieveFile(sourceMappingURL);
      }
      if (!sourceMapData) {
        return null;
      }
      return {
        url: sourceMappingURL,
        map: sourceMapData
      };
    });
    function mapSourcePosition(position) {
      var sourceMap = sourceMapCache[position.source];
      if (!sourceMap) {
        var urlAndMap = retrieveSourceMap(position.source);
        if (urlAndMap) {
          sourceMap = sourceMapCache[position.source] = {
            url: urlAndMap.url,
            map: new SourceMapConsumer(urlAndMap.map)
          };
          if (sourceMap.map.sourcesContent) {
            sourceMap.map.sources.forEach(function(source, i) {
              var contents = sourceMap.map.sourcesContent[i];
              if (contents) {
                var url = supportRelativeURL(sourceMap.url, source);
                fileContentsCache[url] = contents;
              }
            });
          }
        } else {
          sourceMap = sourceMapCache[position.source] = {
            url: null,
            map: null
          };
        }
      }
      if (sourceMap && sourceMap.map && typeof sourceMap.map.originalPositionFor === "function") {
        var originalPosition = sourceMap.map.originalPositionFor(position);
        if (originalPosition.source !== null) {
          originalPosition.source = supportRelativeURL(
            sourceMap.url,
            originalPosition.source
          );
          return originalPosition;
        }
      }
      return position;
    }
    function mapEvalOrigin(origin) {
      var match = /^eval at ([^(]+) \((.+):(\d+):(\d+)\)$/.exec(origin);
      if (match) {
        var position = mapSourcePosition({
          source: match[2],
          line: +match[3],
          column: match[4] - 1
        });
        return "eval at " + match[1] + " (" + position.source + ":" + position.line + ":" + (position.column + 1) + ")";
      }
      match = /^eval at ([^(]+) \((.+)\)$/.exec(origin);
      if (match) {
        return "eval at " + match[1] + " (" + mapEvalOrigin(match[2]) + ")";
      }
      return origin;
    }
    function CallSiteToString() {
      var fileName;
      var fileLocation = "";
      if (this.isNative()) {
        fileLocation = "native";
      } else {
        fileName = this.getScriptNameOrSourceURL();
        if (!fileName && this.isEval()) {
          fileLocation = this.getEvalOrigin();
          fileLocation += ", ";
        }
        if (fileName) {
          fileLocation += fileName;
        } else {
          fileLocation += "<anonymous>";
        }
        var lineNumber = this.getLineNumber();
        if (lineNumber != null) {
          fileLocation += ":" + lineNumber;
          var columnNumber = this.getColumnNumber();
          if (columnNumber) {
            fileLocation += ":" + columnNumber;
          }
        }
      }
      var line = "";
      var functionName = this.getFunctionName();
      var addSuffix = true;
      var isConstructor = this.isConstructor();
      var isMethodCall = !(this.isToplevel() || isConstructor);
      if (isMethodCall) {
        var typeName = this.getTypeName();
        if (typeName === "[object Object]") {
          typeName = "null";
        }
        var methodName = this.getMethodName();
        if (functionName) {
          if (typeName && functionName.indexOf(typeName) != 0) {
            line += typeName + ".";
          }
          line += functionName;
          if (methodName && functionName.indexOf("." + methodName) != functionName.length - methodName.length - 1) {
            line += " [as " + methodName + "]";
          }
        } else {
          line += typeName + "." + (methodName || "<anonymous>");
        }
      } else if (isConstructor) {
        line += "new " + (functionName || "<anonymous>");
      } else if (functionName) {
        line += functionName;
      } else {
        line += fileLocation;
        addSuffix = false;
      }
      if (addSuffix) {
        line += " (" + fileLocation + ")";
      }
      return line;
    }
    function cloneCallSite(frame) {
      var object = {};
      Object.getOwnPropertyNames(Object.getPrototypeOf(frame)).forEach(function(name) {
        object[name] = /^(?:is|get)/.test(name) ? function() {
          return frame[name].call(frame);
        } : frame[name];
      });
      object.toString = CallSiteToString;
      return object;
    }
    function wrapCallSite(frame, state) {
      if (state === void 0) {
        state = { nextPosition: null, curPosition: null };
      }
      if (frame.isNative()) {
        state.curPosition = null;
        return frame;
      }
      var source = frame.getFileName() || frame.getScriptNameOrSourceURL();
      if (source) {
        var line = frame.getLineNumber();
        var column = frame.getColumnNumber() - 1;
        var noHeader = /^v(10\.1[6-9]|10\.[2-9][0-9]|10\.[0-9]{3,}|1[2-9]\d*|[2-9]\d|\d{3,}|11\.11)/;
        var headerLength = noHeader.test(globalProcessVersion()) ? 0 : 62;
        if (line === 1 && column > headerLength && !isInBrowser() && !frame.isEval()) {
          column -= headerLength;
        }
        var position = mapSourcePosition({
          source,
          line,
          column
        });
        state.curPosition = position;
        frame = cloneCallSite(frame);
        var originalFunctionName = frame.getFunctionName;
        frame.getFunctionName = function() {
          if (state.nextPosition == null) {
            return originalFunctionName();
          }
          return state.nextPosition.name || originalFunctionName();
        };
        frame.getFileName = function() {
          return position.source;
        };
        frame.getLineNumber = function() {
          return position.line;
        };
        frame.getColumnNumber = function() {
          return position.column + 1;
        };
        frame.getScriptNameOrSourceURL = function() {
          return position.source;
        };
        return frame;
      }
      var origin = frame.isEval() && frame.getEvalOrigin();
      if (origin) {
        origin = mapEvalOrigin(origin);
        frame = cloneCallSite(frame);
        frame.getEvalOrigin = function() {
          return origin;
        };
        return frame;
      }
      return frame;
    }
    function prepareStackTrace(error, stack) {
      if (emptyCacheBetweenOperations) {
        fileContentsCache = {};
        sourceMapCache = {};
      }
      var name = error.name || "Error";
      var message = error.message || "";
      var errorString = name + ": " + message;
      var state = { nextPosition: null, curPosition: null };
      var processedStack = [];
      for (var i = stack.length - 1; i >= 0; i--) {
        processedStack.push("\n    at " + wrapCallSite(stack[i], state));
        state.nextPosition = state.curPosition;
      }
      state.curPosition = state.nextPosition = null;
      return errorString + processedStack.reverse().join("");
    }
    function getErrorSource(error) {
      var match = /\n    at [^(]+ \((.*):(\d+):(\d+)\)/.exec(error.stack);
      if (match) {
        var source = match[1];
        var line = +match[2];
        var column = +match[3];
        var contents = fileContentsCache[source];
        if (!contents && fs && fs.existsSync(source)) {
          try {
            contents = fs.readFileSync(source, "utf8");
          } catch (er) {
            contents = "";
          }
        }
        if (contents) {
          var code = contents.split(/(?:\r\n|\r|\n)/)[line - 1];
          if (code) {
            return source + ":" + line + "\n" + code + "\n" + new Array(column).join(" ") + "^";
          }
        }
      }
      return null;
    }
    function printErrorAndExit(error) {
      var source = getErrorSource(error);
      var stderr = globalProcessStderr();
      if (stderr && stderr._handle && stderr._handle.setBlocking) {
        stderr._handle.setBlocking(true);
      }
      if (source) {
        console.error();
        console.error(source);
      }
      console.error(error.stack);
      globalProcessExit(1);
    }
    function shimEmitUncaughtException() {
      var origEmit = process.emit;
      process.emit = function(type) {
        if (type === "uncaughtException") {
          var hasStack = arguments[1] && arguments[1].stack;
          var hasListeners = this.listeners(type).length > 0;
          if (hasStack && !hasListeners) {
            return printErrorAndExit(arguments[1]);
          }
        }
        return origEmit.apply(this, arguments);
      };
    }
    var originalRetrieveFileHandlers = retrieveFileHandlers.slice(0);
    var originalRetrieveMapHandlers = retrieveMapHandlers.slice(0);
    exports2.wrapCallSite = wrapCallSite;
    exports2.getErrorSource = getErrorSource;
    exports2.mapSourcePosition = mapSourcePosition;
    exports2.retrieveSourceMap = retrieveSourceMap;
    exports2.install = function(options) {
      options = options || {};
      if (options.environment) {
        environment = options.environment;
        if (["node", "browser", "auto"].indexOf(environment) === -1) {
          throw new Error("environment " + environment + " was unknown. Available options are {auto, browser, node}");
        }
      }
      if (options.retrieveFile) {
        if (options.overrideRetrieveFile) {
          retrieveFileHandlers.length = 0;
        }
        retrieveFileHandlers.unshift(options.retrieveFile);
      }
      if (options.retrieveSourceMap) {
        if (options.overrideRetrieveSourceMap) {
          retrieveMapHandlers.length = 0;
        }
        retrieveMapHandlers.unshift(options.retrieveSourceMap);
      }
      if (options.hookRequire && !isInBrowser()) {
        var Module = dynamicRequire(module2, "module");
        var $compile = Module.prototype._compile;
        if (!$compile.__sourceMapSupport) {
          Module.prototype._compile = function(content, filename) {
            fileContentsCache[filename] = content;
            sourceMapCache[filename] = void 0;
            return $compile.call(this, content, filename);
          };
          Module.prototype._compile.__sourceMapSupport = true;
        }
      }
      if (!emptyCacheBetweenOperations) {
        emptyCacheBetweenOperations = "emptyCacheBetweenOperations" in options ? options.emptyCacheBetweenOperations : false;
      }
      if (!errorFormatterInstalled) {
        errorFormatterInstalled = true;
        Error.prepareStackTrace = prepareStackTrace;
      }
      if (!uncaughtShimInstalled) {
        var installHandler = "handleUncaughtExceptions" in options ? options.handleUncaughtExceptions : true;
        try {
          var worker_threads = dynamicRequire(module2, "worker_threads");
          if (worker_threads.isMainThread === false) {
            installHandler = false;
          }
        } catch (e) {
        }
        if (installHandler && hasGlobalProcessEventEmitter()) {
          uncaughtShimInstalled = true;
          shimEmitUncaughtException();
        }
      }
    };
    exports2.resetRetrieveHandlers = function() {
      retrieveFileHandlers.length = 0;
      retrieveMapHandlers.length = 0;
      retrieveFileHandlers = originalRetrieveFileHandlers.slice(0);
      retrieveMapHandlers = originalRetrieveMapHandlers.slice(0);
      retrieveSourceMap = handlerExec(retrieveMapHandlers);
      retrieveFile = handlerExec(retrieveFileHandlers);
    };
  }
});

// node_modules/source-map-support/register.js
var require_register = __commonJS({
  "node_modules/source-map-support/register.js"() {
    require_source_map_support().install();
  }
});

// node_modules/@homebridge/ciao/lib/util/captured-debug-env.js
var require_captured_debug_env = __commonJS({
  "node_modules/@homebridge/ciao/lib/util/captured-debug-env.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: true });
    exports2.capturedDebugEnv = void 0;
    exports2.capturedDebugEnv = process.env.DEBUG;
  }
});

// node_modules/@homebridge/ciao/lib/util/prerelease-debug.js
var require_prerelease_debug = __commonJS({
  "node_modules/@homebridge/ciao/lib/util/prerelease-debug.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: true });
    exports2.prereleaseDebugNamespaces = prereleaseDebugNamespaces;
    function prereleaseDebugNamespaces(version, debugEnv, conformanceTesting) {
      if (!version.includes("beta") && !conformanceTesting) {
        return null;
      }
      if (debugEnv === void 0) {
        return "ciao:*";
      }
      if (debugEnv === "") {
        return null;
      }
      if (debugEnv.includes("ciao")) {
        return null;
      }
      return `${debugEnv},ciao:*`;
    }
  }
});

// node_modules/@homebridge/ciao/package.json
var require_package2 = __commonJS({
  "node_modules/@homebridge/ciao/package.json"(exports2, module2) {
    module2.exports = {
      name: "@homebridge/ciao",
      version: "1.3.12",
      description: "ciao is a RFC 6763 compliant dns-sd library, advertising on multicast dns (RFC 6762) implemented in plain Typescript/JavaScript",
      main: "lib/index.js",
      types: "lib/index.d.ts",
      maintainers: [
        "Andreas Bauer <mail@anderl-bauer.de>"
      ],
      author: "Andreas Bauer <mail@anderl-bauer.de>",
      homepage: "https://github.com/homebridge/ciao",
      license: "MIT",
      scripts: {
        clean: "rimraf lib && rimraf coverage",
        lint: "eslint 'src/**/*.{js,ts,json}'",
        "lint-docs": "typedoc --emit none",
        build: "npm run clean && tsc",
        test: "jest",
        "test-coverage": "jest --coverage",
        docs: "typedoc",
        prepublishOnly: "npm run build",
        postpublish: "npm run clean",
        preversion: "npm run lint",
        version: "npm run docs && git add docs"
      },
      bin: {
        "ciao-bcs": "lib/bonjour-conformance-testing.js"
      },
      keywords: [
        "ciao",
        "rfc-6762",
        "rfc-6763",
        "multicast-dns",
        "dns-sd",
        "bonjour",
        "zeroconf",
        "zero-configuration",
        "mdns",
        "mdns-sd",
        "service-discovery"
      ],
      repository: {
        type: "git",
        url: "git+https://github.com/homebridge/ciao.git"
      },
      bugs: {
        url: "https://github.com/homebridge/ciao/issues"
      },
      files: [
        "lib",
        "types",
        "README.md",
        "LICENSE",
        "package.json",
        "package-lock.json"
      ],
      dependencies: {
        debug: "^4.4.3",
        "fast-deep-equal": "^3.1.3",
        "source-map-support": "^0.5.21",
        tslib: "^2.8.1"
      },
      devDependencies: {
        "@eslint/eslintrc": "^3.3.6",
        "@eslint/js": "^10.0.1",
        "@types/debug": "^4.1.13",
        "@types/jest": "^30.0.0",
        "@types/node": "^26.2.0",
        "@types/source-map-support": "^0.5.10",
        "@typescript-eslint/eslint-plugin": "^8.67.0",
        "@typescript-eslint/parser": "^8.67.0",
        eslint: "^10.8.1",
        jest: "^30.4.2",
        rimraf: "^6.1.3",
        "ts-jest": "^29.4.12",
        "ts-node": "^10.9.2",
        typedoc: "^0.28.20",
        typescript: "^6.0.3"
      },
      allowScripts: {
        "unrs-resolver@1.12.2": true,
        "fsevents@2.3.3": true
      }
    };
  }
});

// node_modules/@homebridge/ciao/lib/util/dns-equal.js
var require_dns_equal = __commonJS({
  "node_modules/@homebridge/ciao/lib/util/dns-equal.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: true });
    exports2.dnsLowerCase = dnsLowerCase;
    var asciiPattern = /[A-Z]/g;
    function dnsLowerCase(value) {
      return value.replace(asciiPattern, (s) => s.toLowerCase());
    }
  }
});

// node_modules/@homebridge/ciao/lib/coder/dns-string-utils.js
var require_dns_string_utils = __commonJS({
  "node_modules/@homebridge/ciao/lib/coder/dns-string-utils.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: true });
    exports2.dnsTypeToString = dnsTypeToString;
    function dnsTypeToString(type) {
      switch (type) {
        case 1:
          return "A";
        case 5:
          return "CNAME";
        case 12:
          return "PTR";
        case 16:
          return "TXT";
        case 28:
          return "AAAA";
        case 33:
          return "SRV";
        case 41:
          return "OPT";
        case 47:
          return "NSEC";
        case 255:
          return "ANY";
      }
      return "UNSUPPORTED_" + type;
    }
  }
});

// node_modules/@homebridge/ciao/lib/coder/DNSLabelCoder.js
var require_DNSLabelCoder = __commonJS({
  "node_modules/@homebridge/ciao/lib/coder/DNSLabelCoder.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: true });
    exports2.NonCompressionLabelCoder = exports2.DNSLabelCoder = void 0;
    var tslib_1 = (init_tslib_es6(), __toCommonJS(tslib_es6_exports));
    var assert_1 = tslib_1.__importDefault(require("assert"));
    var DNSLabelCoder = class _DNSLabelCoder {
      constructor(legacyUnicastEncoding) {
        this.trackedLengths = [];
        this.writtenNames = [];
        this.legacyUnicastEncoding = legacyUnicastEncoding || false;
      }
      initBuf(buffer) {
        this.buffer = buffer;
      }
      initRRLocation(recordOffset, rDataOffset, rDataLength) {
        this.startOfRR = recordOffset;
        this.startOfRData = rDataOffset;
        this.rDataLength = rDataLength;
      }
      clearRRLocation() {
        this.startOfRR = void 0;
        this.startOfRData = void 0;
        this.rDataLength = void 0;
      }
      getUncompressedNameLength(name) {
        if (name === ".") {
          return 1;
        }
        (0, assert_1.default)(name.endsWith("."), "Supplied illegal name which doesn't end with the root label!");
        let length = 0;
        const labels = name.split(".");
        for (let i = 0; i < labels.length; i++) {
          const label = labels[i];
          if (!label && i < labels.length - 1) {
            assert_1.default.fail("Label " + i + " in name '" + name + "' was empty");
          }
          length += _DNSLabelCoder.getLabelLength(label);
        }
        return length;
      }
      getNameLength(name) {
        if (_DNSLabelCoder.DISABLE_COMPRESSION) {
          return this.getUncompressedNameLength(name);
        }
        if (name === ".") {
          return 1;
        }
        (0, assert_1.default)(name.endsWith("."), "Supplied illegal name which doesn't end with the root label!");
        const labelLengths = name.split(".").map((label) => _DNSLabelCoder.getLabelLength(label));
        const nameLength = {
          name,
          length: 0,
          // total length needed for encoding (with compression enabled)
          labelLengths
        };
        let candidateSharingLongestSuffix = void 0;
        let longestSuffixLength = 0;
        for (let i = 0; i < this.trackedLengths.length; i++) {
          const element = this.trackedLengths[i];
          const suffixLength = _DNSLabelCoder.computeLabelSuffixLength(element.name, name);
          if (suffixLength > longestSuffixLength) {
            candidateSharingLongestSuffix = element;
            longestSuffixLength = suffixLength;
          }
        }
        let length = 0;
        if (candidateSharingLongestSuffix) {
          const pointingFromIndex = labelLengths.length - 1 - longestSuffixLength;
          for (let i = 0; i < pointingFromIndex; i++) {
            length += labelLengths[i];
          }
          length += 2;
        } else {
          for (let i = 0; i < labelLengths.length; i++) {
            length += labelLengths[i];
          }
        }
        nameLength.length = length;
        this.trackedLengths.push(nameLength);
        return nameLength.length;
      }
      encodeUncompressedName(name, offset) {
        if (!this.buffer) {
          assert_1.default.fail("Illegal state. Buffer not initialized!");
        }
        return _DNSLabelCoder.encodeUncompressedName(name, this.buffer, offset);
      }
      static encodeUncompressedName(name, buffer, offset) {
        (0, assert_1.default)(name.endsWith("."), "Name does not end with the root label");
        const oldOffset = offset;
        const labels = name === "." ? [""] : name.split(".");
        for (let i = 0; i < labels.length; i++) {
          const label = labels[i];
          if (label === "") {
            (0, assert_1.default)(i === labels.length - 1, "Encountered root label being not at the end of the domain name");
            buffer.writeUInt8(0, offset++);
            break;
          }
          const length = buffer.write(label, offset + 1);
          buffer.writeUInt8(length, offset);
          offset += length + 1;
        }
        return offset - oldOffset;
      }
      encodeName(name, offset) {
        if (_DNSLabelCoder.DISABLE_COMPRESSION) {
          return this.encodeUncompressedName(name, offset);
        }
        if (!this.buffer) {
          assert_1.default.fail("Illegal state. Buffer not initialized!");
        }
        if (name === ".") {
          this.buffer.writeUInt8(0, offset);
          return 1;
        }
        const oldOffset = offset;
        const labels = name.split(".");
        const writtenName = {
          name,
          writtenLabels: new Array(labels.length).fill(-1)
          // init with "-1" meaning unknown location
        };
        let candidateSharingLongestSuffix = void 0;
        let longestSuffixLength = 0;
        for (let i = 0; i < this.writtenNames.length; i++) {
          const element = this.writtenNames[i];
          const suffixLength = _DNSLabelCoder.computeLabelSuffixLength(element.name, name);
          if (suffixLength > longestSuffixLength) {
            candidateSharingLongestSuffix = element;
            longestSuffixLength = suffixLength;
          }
        }
        if (candidateSharingLongestSuffix) {
          const pointingFromIndex = labels.length - 1 - longestSuffixLength;
          const pointingToIndex = candidateSharingLongestSuffix.writtenLabels.length - 1 - longestSuffixLength;
          for (let i = 0; i < pointingFromIndex; i++) {
            writtenName.writtenLabels[i] = offset;
            offset += _DNSLabelCoder.writeLabel(labels[i], this.buffer, offset);
          }
          const pointerDestination = candidateSharingLongestSuffix.writtenLabels[pointingToIndex];
          (0, assert_1.default)(pointerDestination !== -1, "Label which was pointed at wasn't yet written to the buffer!");
          (0, assert_1.default)(pointerDestination <= _DNSLabelCoder.NOT_POINTER_MASK, "Pointer exceeds to length of a maximum of 14 bits");
          (0, assert_1.default)(pointerDestination < offset, "Pointer can only point to a prior location");
          const pointer = _DNSLabelCoder.POINTER_MASK | pointerDestination;
          this.buffer.writeUInt16BE(pointer, offset);
          offset += 2;
        } else {
          for (let i = 0; i < labels.length; i++) {
            writtenName.writtenLabels[i] = offset;
            offset += _DNSLabelCoder.writeLabel(labels[i], this.buffer, offset);
          }
        }
        this.writtenNames.push(writtenName);
        return offset - oldOffset;
      }
      decodeName(offset, resolvePointers = true) {
        if (!this.buffer) {
          assert_1.default.fail("Illegal state. Buffer not initialized!");
        }
        const oldOffset = offset;
        let name = "";
        for (; ; ) {
          const length = this.buffer.readUInt8(offset++);
          if (length === 0) {
            name += ".";
            break;
          }
          const labelTypePattern = length & _DNSLabelCoder.POINTER_MASK_ONE_BYTE;
          if (labelTypePattern) {
            if (labelTypePattern === _DNSLabelCoder.POINTER_MASK_ONE_BYTE) {
              const pointer = this.buffer.readUInt16BE(offset - 1) & _DNSLabelCoder.NOT_POINTER_MASK;
              offset++;
              if (!resolvePointers) {
                name += name ? ".~" : "~";
                break;
              }
              (0, assert_1.default)(pointer < oldOffset, "Pointer at " + (offset - 2) + " MUST point to a prior location!");
              name += (name ? "." : "") + this.decodeName(pointer).data;
              break;
            } else if (labelTypePattern === _DNSLabelCoder.LOCAL_COMPRESSION_ONE_BYTE) {
              let localPointer = this.buffer.readUInt16BE(offset - 1) & _DNSLabelCoder.NOT_POINTER_MASK;
              offset++;
              if (!resolvePointers) {
                name += name ? ".~" : "~";
                break;
              }
              if (localPointer >= 0 && localPointer < 255) {
                (0, assert_1.default)(this.startOfRR !== void 0, "Cannot decompress locally compressed name as record is not initialized!");
                localPointer += this.startOfRR;
                (0, assert_1.default)(localPointer < oldOffset, "LocalPointer <255 at " + (offset - 2) + " MUST point to a prior location!");
                name += (name ? "." : "") + this.decodeName(localPointer).data;
              } else if (localPointer >= 256) {
                (0, assert_1.default)(this.startOfRData !== void 0 && this.rDataLength !== void 0, "Cannot decompress locally compressed name as record is not initialized!");
                localPointer -= 256;
                localPointer += this.startOfRData;
                (0, assert_1.default)(localPointer < oldOffset, "LocalPointer >=256 at " + (offset - 2) + " MUST point to a prior location!");
                name += (name ? "." : "") + this.decodeName(localPointer).data;
              } else {
                assert_1.default.fail("Encountered unknown pointer range " + localPointer);
              }
              break;
            } else if (labelTypePattern === _DNSLabelCoder.EXTENDED_LABEL_TYPE_ONE_BYTE) {
              const extendedLabelType = length & _DNSLabelCoder.NOT_POINTER_MASK_ONE_BYTE;
              assert_1.default.fail("Received extended label type " + extendedLabelType + " at " + (offset - 1));
            } else {
              assert_1.default.fail("Encountered unknown pointer type: " + Buffer.from([labelTypePattern >> 6]).toString("hex") + " (with original byte " + Buffer.from([length]).toString("hex") + ")");
            }
          }
          const label = this.buffer.toString("utf-8", offset, offset + length);
          offset += length;
          name += (name ? "." : "") + label;
        }
        return {
          data: name,
          readBytes: offset - oldOffset
        };
      }
      static getLabelLength(label) {
        if (!label) {
          return 1;
        } else {
          const byteLength = Buffer.byteLength(label);
          (0, assert_1.default)(byteLength <= 63, "Label cannot be longer than 63 bytes (" + label + ")");
          return 1 + byteLength;
        }
      }
      static writeLabel(label, buffer, offset) {
        if (!label) {
          buffer.writeUInt8(0, offset);
          return 1;
        } else {
          const length = buffer.write(label, offset + 1);
          buffer.writeUInt8(length, offset);
          return length + 1;
        }
      }
      static computeLabelSuffixLength(a, b) {
        (0, assert_1.default)(a.length !== 0 && b.length !== 0, "Encountered empty name when comparing suffixes!");
        const lastAIndex = a.length - 1;
        const lastBIndex = b.length - 1;
        let equalLabels = 0;
        let exitByBreak = false;
        for (let i = 1; i <= lastAIndex && i <= lastBIndex; i++) {
          const aChar = a.charAt(lastAIndex - i);
          const bChar = b.charAt(lastBIndex - i);
          (0, assert_1.default)(!!aChar && !!bChar, "Seemingly encountered out of bounds trying to calculate suffixes");
          if (aChar !== bChar) {
            exitByBreak = true;
            break;
          } else if (aChar === ".") {
            equalLabels++;
          }
        }
        if (!exitByBreak) {
          const comparedCharacters = Math.min(lastAIndex, lastBIndex);
          const lastLongerIndex = Math.max(lastAIndex, lastBIndex);
          const boundaryIndex = lastLongerIndex - comparedCharacters - 1;
          const longer = lastAIndex >= lastBIndex ? a : b;
          if (boundaryIndex < 0 || longer.charAt(boundaryIndex) === ".") {
            equalLabels++;
          }
        }
        return equalLabels;
      }
    };
    exports2.DNSLabelCoder = DNSLabelCoder;
    DNSLabelCoder.DISABLE_COMPRESSION = false;
    DNSLabelCoder.POINTER_MASK = 49152;
    DNSLabelCoder.POINTER_MASK_ONE_BYTE = 192;
    DNSLabelCoder.LOCAL_COMPRESSION_ONE_BYTE = 128;
    DNSLabelCoder.EXTENDED_LABEL_TYPE_ONE_BYTE = 64;
    DNSLabelCoder.NOT_POINTER_MASK = 16383;
    DNSLabelCoder.NOT_POINTER_MASK_ONE_BYTE = 63;
    var NonCompressionLabelCoder = class extends DNSLabelCoder {
      getNameLength(name) {
        return this.getUncompressedNameLength(name);
      }
      encodeName(name, offset) {
        return this.encodeUncompressedName(name, offset);
      }
    };
    exports2.NonCompressionLabelCoder = NonCompressionLabelCoder;
    NonCompressionLabelCoder.INSTANCE = new NonCompressionLabelCoder();
  }
});

// node_modules/@homebridge/ciao/lib/coder/ResourceRecord.js
var require_ResourceRecord = __commonJS({
  "node_modules/@homebridge/ciao/lib/coder/ResourceRecord.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: true });
    exports2.ResourceRecord = void 0;
    var tslib_1 = (init_tslib_es6(), __toCommonJS(tslib_es6_exports));
    var assert_1 = tslib_1.__importDefault(require("assert"));
    var debug_1 = tslib_1.__importDefault(require_src());
    var dns_equal_1 = require_dns_equal();
    var dns_string_utils_1 = require_dns_string_utils();
    var DNSLabelCoder_1 = require_DNSLabelCoder();
    var debug = (0, debug_1.default)("ciao:decoder");
    var ResourceRecord = class _ResourceRecord {
      constructor(name, type, ttl = _ResourceRecord.RR_DEFAULT_TTL, flushFlag = false, clazz = 1) {
        this.flushFlag = false;
        if (typeof name === "string") {
          if (!name.endsWith(".")) {
            name = name + ".";
          }
          this.name = name;
          this.type = type;
          this.class = clazz;
          this.ttl = ttl;
          this.flushFlag = flushFlag;
        } else {
          this.name = name.name;
          this.type = name.type;
          this.class = name.class;
          this.ttl = name.ttl;
          this.flushFlag = name.flushFlag;
        }
      }
      getLowerCasedName() {
        return this.lowerCasedName || (this.lowerCasedName = (0, dns_equal_1.dnsLowerCase)(this.name));
      }
      getEncodingLength(coder) {
        return coder.getNameLength(this.name) + 10 + this.getRDataEncodingLength(coder);
      }
      encode(coder, buffer, offset) {
        const oldOffset = offset;
        const nameLength = coder.encodeName(this.name, offset);
        offset += nameLength;
        buffer.writeUInt16BE(this.type, offset);
        offset += 2;
        let rClass = this.class;
        if (this.flushFlag) {
          rClass |= _ResourceRecord.FLUSH_MASK;
        }
        buffer.writeUInt16BE(rClass, offset);
        offset += 2;
        buffer.writeUInt32BE(this.ttl, offset);
        offset += 4;
        const dataLength = this.encodeRData(coder, buffer, offset + 2);
        buffer.writeUInt16BE(dataLength, offset);
        offset += 2 + dataLength;
        return offset - oldOffset;
      }
      getRawData() {
        const coder = DNSLabelCoder_1.NonCompressionLabelCoder.INSTANCE;
        const length = this.getRDataEncodingLength(coder);
        const buffer = Buffer.allocUnsafe(length);
        coder.initBuf(buffer);
        const writtenBytes = this.encodeRData(coder, buffer, 0);
        (0, assert_1.default)(writtenBytes === buffer.length, "Didn't completely write to the buffer! (" + writtenBytes + "!=" + buffer.length + ")");
        coder.initBuf();
        return buffer;
      }
      static clone(records) {
        return records.map((record) => record.clone());
      }
      getRecordRepresentation() {
        return {
          name: this.name,
          type: this.type,
          class: this.class,
          ttl: this.ttl,
          flushFlag: this.flushFlag
        };
      }
      /**
       * Returns if this and the supplied record are the same (ignoring ttl and flush flag)
       * @param record
       */
      aboutEqual(record) {
        return this.type === record.type && this.name === record.name && this.class === record.class && this.dataEquals(record);
      }
      representsSameData(record) {
        return this.type === record.type && this.name === record.name && this.class === record.class;
      }
      asString() {
        return `RR ${this.name} ${this.type} ${this.class} ${this.dataAsString()}`;
      }
      static decode(context, coder, buffer, offset) {
        const oldOffset = offset;
        const decodedHeader = this.decodeRecordHeader(coder, buffer, offset);
        offset += decodedHeader.readBytes;
        const header = decodedHeader.data;
        const rrDecoder = this.typeToRecordDecoder.get(header.type);
        if (!rrDecoder) {
          return { readBytes: offset + header.rDataLength - oldOffset };
        }
        coder.initRRLocation(oldOffset, offset, header.rDataLength);
        const rdata = buffer.subarray(0, offset + header.rDataLength);
        let decodedRecord;
        try {
          decodedRecord = rrDecoder(coder, header, rdata, offset);
        } catch (error) {
          debug(`Received malformed rdata section for ${(0, dns_string_utils_1.dnsTypeToString)(header.type)} ${header.name} ${header.ttl} from ${context.address}:${context.port} with data '${rdata.subarray(offset).toString("hex")}': ${error.stack}`);
          return { readBytes: offset + header.rDataLength - oldOffset };
        }
        offset += decodedRecord.readBytes;
        coder.clearRRLocation();
        return {
          data: decodedRecord.data,
          readBytes: offset - oldOffset
        };
      }
      static decodeRecordHeader(coder, buffer, offset) {
        const oldOffset = offset;
        const decodedName = coder.decodeName(offset);
        offset += decodedName.readBytes;
        const type = buffer.readUInt16BE(offset);
        offset += 2;
        const rClass = buffer.readUInt16BE(offset);
        offset += 2;
        let clazz;
        let flushFlag = false;
        if (type !== 41) {
          clazz = rClass & this.NOT_FLUSH_MASK;
          flushFlag = !!(rClass & this.FLUSH_MASK);
        } else {
          clazz = rClass;
        }
        const ttl = buffer.readUInt32BE(offset);
        offset += 4;
        const rDataLength = buffer.readUInt16BE(offset);
        offset += 2;
        const rHeader = {
          name: decodedName.data,
          type,
          class: clazz,
          ttl,
          flushFlag,
          rDataLength
        };
        return {
          data: rHeader,
          readBytes: offset - oldOffset
        };
      }
    };
    exports2.ResourceRecord = ResourceRecord;
    ResourceRecord.typeToRecordDecoder = /* @__PURE__ */ new Map();
    ResourceRecord.FLUSH_MASK = 32768;
    ResourceRecord.NOT_FLUSH_MASK = 32767;
    ResourceRecord.RR_DEFAULT_TTL_SHORT = 120;
    ResourceRecord.RR_DEFAULT_TTL = 4500;
  }
});

// node_modules/@homebridge/ciao/lib/coder/records/AAAARecord.js
var require_AAAARecord = __commonJS({
  "node_modules/@homebridge/ciao/lib/coder/records/AAAARecord.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: true });
    exports2.AAAARecord = void 0;
    var tslib_1 = (init_tslib_es6(), __toCommonJS(tslib_es6_exports));
    var assert_1 = tslib_1.__importDefault(require("assert"));
    var net_1 = tslib_1.__importDefault(require("net"));
    var domain_formatter_1 = require_domain_formatter();
    var ResourceRecord_1 = require_ResourceRecord();
    var AAAARecord = class _AAAARecord extends ResourceRecord_1.ResourceRecord {
      constructor(name, ipAddress, flushFlag, ttl) {
        if (typeof name === "string") {
          super(name, 28, ttl || _AAAARecord.DEFAULT_TTL, flushFlag);
        } else {
          (0, assert_1.default)(
            name.type === 28
            /* RType.AAAA */
          );
          super(name);
        }
        (0, assert_1.default)(net_1.default.isIPv6(ipAddress), "IP address is not in v6 format!");
        this.ipAddress = ipAddress;
      }
      getRDataEncodingLength() {
        return 16;
      }
      encodeRData(coder, buffer, offset) {
        const oldOffset = offset;
        const address = (0, domain_formatter_1.enlargeIPv6)(this.ipAddress);
        const hextets = address.split(":");
        (0, assert_1.default)(hextets.length === 8, "invalid IP address");
        for (const hextet of hextets) {
          const number = parseInt(hextet, 16);
          buffer.writeUInt16BE(number, offset);
          offset += 2;
        }
        return offset - oldOffset;
      }
      static decodeData(coder, header, buffer, offset) {
        const oldOffset = offset;
        const ipBytes = new Array(8);
        for (let i = 0; i < 8; i++) {
          const number = buffer.readUInt16BE(offset);
          offset += 2;
          ipBytes[i] = number.toString(16);
        }
        const ipAddress = (0, domain_formatter_1.shortenIPv6)(ipBytes.join(":"));
        return {
          data: new _AAAARecord(header, ipAddress),
          readBytes: offset - oldOffset
        };
      }
      clone() {
        return new _AAAARecord(this.getRecordRepresentation(), this.ipAddress);
      }
      dataAsString() {
        return this.ipAddress;
      }
      dataEquals(record) {
        return this.ipAddress === record.ipAddress;
      }
    };
    exports2.AAAARecord = AAAARecord;
    AAAARecord.DEFAULT_TTL = AAAARecord.RR_DEFAULT_TTL_SHORT;
  }
});

// node_modules/@homebridge/ciao/lib/coder/records/ARecord.js
var require_ARecord = __commonJS({
  "node_modules/@homebridge/ciao/lib/coder/records/ARecord.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: true });
    exports2.ARecord = void 0;
    var tslib_1 = (init_tslib_es6(), __toCommonJS(tslib_es6_exports));
    var assert_1 = tslib_1.__importDefault(require("assert"));
    var net_1 = tslib_1.__importDefault(require("net"));
    var ResourceRecord_1 = require_ResourceRecord();
    var ARecord = class _ARecord extends ResourceRecord_1.ResourceRecord {
      constructor(name, ipAddress, flushFlag, ttl) {
        if (typeof name === "string") {
          super(name, 1, ttl || _ARecord.DEFAULT_TTL, flushFlag);
        } else {
          (0, assert_1.default)(
            name.type === 1
            /* RType.A */
          );
          super(name);
        }
        (0, assert_1.default)(net_1.default.isIPv4(ipAddress), "IP address is not in IPv4 format!");
        this.ipAddress = ipAddress;
      }
      getRDataEncodingLength() {
        return 4;
      }
      encodeRData(coder, buffer, offset) {
        const oldOffset = offset;
        const bytes = this.ipAddress.split(".");
        (0, assert_1.default)(bytes.length === 4, "invalid ip address");
        for (const byte of bytes) {
          const number = parseInt(byte, 10);
          buffer.writeUInt8(number, offset++);
        }
        return offset - oldOffset;
      }
      static decodeData(coder, header, buffer, offset) {
        const oldOffset = offset;
        const ipBytes = new Array(4);
        for (let i = 0; i < 4; i++) {
          const byte = buffer.readUInt8(offset++);
          ipBytes[i] = byte.toString(10);
        }
        const ipAddress = ipBytes.join(".");
        return {
          data: new _ARecord(header, ipAddress),
          readBytes: offset - oldOffset
        };
      }
      clone() {
        return new _ARecord(this.getRecordRepresentation(), this.ipAddress);
      }
      dataAsString() {
        return this.ipAddress;
      }
      dataEquals(record) {
        return this.ipAddress === record.ipAddress;
      }
    };
    exports2.ARecord = ARecord;
    ARecord.DEFAULT_TTL = ARecord.RR_DEFAULT_TTL_SHORT;
  }
});

// node_modules/@homebridge/ciao/lib/coder/records/CNAMERecord.js
var require_CNAMERecord = __commonJS({
  "node_modules/@homebridge/ciao/lib/coder/records/CNAMERecord.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: true });
    exports2.CNAMERecord = void 0;
    var tslib_1 = (init_tslib_es6(), __toCommonJS(tslib_es6_exports));
    var assert_1 = tslib_1.__importDefault(require("assert"));
    var dns_equal_1 = require_dns_equal();
    var ResourceRecord_1 = require_ResourceRecord();
    var CNAMERecord = class _CNAMERecord extends ResourceRecord_1.ResourceRecord {
      constructor(name, cname, flushFlag, ttl) {
        if (typeof name === "string") {
          super(name, 5, ttl, flushFlag);
        } else {
          (0, assert_1.default)(
            name.type === 5
            /* RType.CNAME */
          );
          super(name);
        }
        if (!cname.endsWith(".")) {
          cname += ".";
        }
        this.cname = cname;
      }
      getLowerCasedCName() {
        return this.lowerCasedCName || (this.lowerCasedCName = (0, dns_equal_1.dnsLowerCase)(this.cname));
      }
      getRDataEncodingLength(coder) {
        return coder.getNameLength(this.cname);
      }
      encodeRData(coder, buffer, offset) {
        const oldOffset = offset;
        const cnameLength = coder.encodeName(this.cname, offset);
        offset += cnameLength;
        return offset - oldOffset;
      }
      static decodeData(coder, header, buffer, offset) {
        const oldOffset = offset;
        const decodedName = coder.decodeName(offset);
        offset += decodedName.readBytes;
        return {
          data: new _CNAMERecord(header, decodedName.data),
          readBytes: offset - oldOffset
        };
      }
      clone() {
        return new _CNAMERecord(this.getRecordRepresentation(), this.cname);
      }
      dataAsString() {
        return this.cname;
      }
      dataEquals(record) {
        return this.getLowerCasedCName() === record.getLowerCasedCName();
      }
    };
    exports2.CNAMERecord = CNAMERecord;
    CNAMERecord.DEFAULT_TTL = ResourceRecord_1.ResourceRecord.RR_DEFAULT_TTL;
  }
});

// node_modules/fast-deep-equal/index.js
var require_fast_deep_equal = __commonJS({
  "node_modules/fast-deep-equal/index.js"(exports2, module2) {
    "use strict";
    module2.exports = function equal(a, b) {
      if (a === b) return true;
      if (a && b && typeof a == "object" && typeof b == "object") {
        if (a.constructor !== b.constructor) return false;
        var length, i, keys2;
        if (Array.isArray(a)) {
          length = a.length;
          if (length != b.length) return false;
          for (i = length; i-- !== 0; )
            if (!equal(a[i], b[i])) return false;
          return true;
        }
        if (a.constructor === RegExp) return a.source === b.source && a.flags === b.flags;
        if (a.valueOf !== Object.prototype.valueOf) return a.valueOf() === b.valueOf();
        if (a.toString !== Object.prototype.toString) return a.toString() === b.toString();
        keys2 = Object.keys(a);
        length = keys2.length;
        if (length !== Object.keys(b).length) return false;
        for (i = length; i-- !== 0; )
          if (!Object.prototype.hasOwnProperty.call(b, keys2[i])) return false;
        for (i = length; i-- !== 0; ) {
          var key = keys2[i];
          if (!equal(a[key], b[key])) return false;
        }
        return true;
      }
      return a !== a && b !== b;
    };
  }
});

// node_modules/@homebridge/ciao/lib/coder/records/NSECRecord.js
var require_NSECRecord = __commonJS({
  "node_modules/@homebridge/ciao/lib/coder/records/NSECRecord.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: true });
    exports2.NSECRecord = void 0;
    var tslib_1 = (init_tslib_es6(), __toCommonJS(tslib_es6_exports));
    var assert_1 = tslib_1.__importDefault(require("assert"));
    var fast_deep_equal_1 = tslib_1.__importDefault(require_fast_deep_equal());
    var dns_equal_1 = require_dns_equal();
    var ResourceRecord_1 = require_ResourceRecord();
    var NSECRecord = class _NSECRecord extends ResourceRecord_1.ResourceRecord {
      constructor(name, nextDomainName, rrtypes, ttl, flushFlag) {
        if (typeof name === "string") {
          super(name, 47, ttl || _NSECRecord.RR_DEFAULT_TTL_SHORT, flushFlag);
        } else {
          (0, assert_1.default)(
            name.type === 47
            /* RType.NSEC */
          );
          super(name);
        }
        if (!nextDomainName.endsWith(".")) {
          nextDomainName += ".";
        }
        this.nextDomainName = nextDomainName;
        this.rrTypeWindows = _NSECRecord.rrTypesToWindowMap(rrtypes);
      }
      getLowerCasedNextDomainName() {
        return this.lowerCasedNextDomainName || (this.lowerCasedNextDomainName = (0, dns_equal_1.dnsLowerCase)(this.nextDomainName));
      }
      getRRTypesBitMapEncodingLength() {
        let rrTypesBitMapLength = 0;
        for (const window2 of this.rrTypeWindows) {
          (0, assert_1.default)(window2.rrtypes.length > 0, "types array for windowId " + window2.windowId + " cannot be empty!");
          rrTypesBitMapLength += 2 + window2.bitMapSize;
        }
        return rrTypesBitMapLength;
      }
      getRDataEncodingLength(coder) {
        return coder.getUncompressedNameLength(this.nextDomainName) + this.getRRTypesBitMapEncodingLength();
      }
      encodeRData(coder, buffer, offset) {
        const oldOffset = offset;
        const length = coder.encodeUncompressedName(this.nextDomainName, offset);
        offset += length;
        for (const window2 of this.rrTypeWindows) {
          buffer.writeUInt8(window2.windowId, offset++);
          buffer.writeUInt8(window2.bitMapSize, offset++);
          const bitmap = Buffer.alloc(window2.bitMapSize);
          for (const type of window2.rrtypes) {
            const byteNum = (type & 255) >> 3;
            let mask = bitmap.readUInt8(byteNum);
            mask |= 1 << 7 - (type & 7);
            bitmap.writeUInt8(mask, byteNum);
          }
          bitmap.copy(buffer, offset);
          offset += bitmap.length;
        }
        return offset - oldOffset;
      }
      static decodeData(coder, header, buffer, offset) {
        const oldOffset = offset;
        const decodedNextDomainName = coder.decodeName(offset, false);
        offset += decodedNextDomainName.readBytes;
        const rrTypes = [];
        while (offset < buffer.length) {
          const windowId = buffer.readUInt8(offset++);
          const bitMapLength = buffer.readUInt8(offset++);
          const upperRType = windowId << 8;
          for (let block = 0; block < bitMapLength; block++) {
            const byte = buffer.readUInt8(offset++);
            for (let bit = 0; bit < 8; bit++) {
              if (byte & 1 << 7 - bit) {
                const rType = upperRType | block << 3 | bit;
                rrTypes.push(rType);
              }
            }
          }
        }
        return {
          data: new _NSECRecord(header, decodedNextDomainName.data, rrTypes),
          readBytes: offset - oldOffset
        };
      }
      clone() {
        return new _NSECRecord(this.getRecordRepresentation(), this.nextDomainName, _NSECRecord.windowsToRRTypes(this.rrTypeWindows));
      }
      dataAsString() {
        return `${this.nextDomainName} [${_NSECRecord.windowsToRRTypes(this.rrTypeWindows).map((rtype) => "" + rtype).join(",")}]`;
      }
      dataEquals(record) {
        return this.getLowerCasedNextDomainName() === record.getLowerCasedNextDomainName() && (0, fast_deep_equal_1.default)(this.rrTypeWindows, record.rrTypeWindows);
      }
      static rrTypesToWindowMap(rrtypes) {
        const rrTypeWindows = [];
        for (const rrtype of rrtypes) {
          const windowId = rrtype >> 8;
          let window2 = void 0;
          for (const window0 of rrTypeWindows) {
            if (window0.windowId === windowId) {
              window2 = window0;
              break;
            }
          }
          if (!window2) {
            window2 = {
              windowId,
              bitMapSize: ((rrtype & 255) >> 3) + 1,
              rrtypes: [rrtype]
            };
            rrTypeWindows.push(window2);
          } else {
            window2.rrtypes.push(rrtype);
            const bitMapSize = ((rrtype & 255) >> 3) + 1;
            if (bitMapSize > window2.bitMapSize) {
              window2.bitMapSize = bitMapSize;
            }
          }
        }
        rrTypeWindows.sort((a, b) => a.windowId - b.windowId);
        rrTypeWindows.forEach((window2) => window2.rrtypes.sort((a, b) => a - b));
        return rrTypeWindows;
      }
      static windowsToRRTypes(windows) {
        const rrtypes = [];
        for (const window2 of windows) {
          rrtypes.push(...window2.rrtypes);
        }
        return rrtypes;
      }
    };
    exports2.NSECRecord = NSECRecord;
  }
});

// node_modules/@homebridge/ciao/lib/coder/records/OPTRecord.js
var require_OPTRecord = __commonJS({
  "node_modules/@homebridge/ciao/lib/coder/records/OPTRecord.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: true });
    exports2.OPTRecord = void 0;
    var tslib_1 = (init_tslib_es6(), __toCommonJS(tslib_es6_exports));
    var assert_1 = tslib_1.__importDefault(require("assert"));
    var fast_deep_equal_1 = tslib_1.__importDefault(require_fast_deep_equal());
    var ResourceRecord_1 = require_ResourceRecord();
    var OPTRecord = class _OPTRecord extends ResourceRecord_1.ResourceRecord {
      constructor(udpPayloadSize, options, extendedRCode, flags, ednsVersion, ttl) {
        if (typeof udpPayloadSize === "number") {
          super(".", 41, ttl, false, udpPayloadSize);
          this.udpPayloadSize = udpPayloadSize;
        } else {
          (0, assert_1.default)(
            udpPayloadSize.type === 41
            /* RType.OPT */
          );
          super(udpPayloadSize);
          this.udpPayloadSize = udpPayloadSize.class;
        }
        this.extendedRCode = extendedRCode || 0;
        this.ednsVersion = ednsVersion || _OPTRecord.EDNS_VERSION;
        this.flags = {
          dnsSecOK: (flags === null || flags === void 0 ? void 0 : flags.dnsSecOK) || false,
          zero: (flags === null || flags === void 0 ? void 0 : flags.zero) || 0,
          ...flags
        };
        this.options = options || [];
      }
      getRDataEncodingLength() {
        let length = 0;
        for (const option of this.options) {
          length += 2 + 2 + option.data.length;
        }
        return length;
      }
      encodeRData(coder, buffer, offset) {
        const oldOffset = offset;
        const classOffset = offset - 8;
        const ttlOffset = offset - 6;
        buffer.writeUInt16BE(this.udpPayloadSize, classOffset);
        buffer.writeUInt8(this.extendedRCode, ttlOffset);
        buffer.writeUInt8(this.ednsVersion, ttlOffset + 1);
        let flags = this.flags.zero || 0;
        if (this.flags.dnsSecOK) {
          flags |= _OPTRecord.DNS_SEC_OK_MASK;
        }
        buffer.writeUInt16BE(flags, ttlOffset + 2);
        for (const option of this.options) {
          buffer.writeUInt16BE(option.code, offset);
          offset += 2;
          buffer.writeUInt16BE(option.data.length, offset);
          offset += 2;
          option.data.copy(buffer, offset);
          offset += option.data.length;
        }
        return offset - oldOffset;
      }
      static decodeData(coder, header, buffer, offset) {
        const oldOffset = offset;
        const classOffset = offset - 8;
        const ttlOffset = offset - 6;
        const udpPayloadSize = buffer.readUInt16BE(classOffset);
        const extendedRCode = buffer.readUInt8(ttlOffset);
        const ednsVersion = buffer.readUInt8(ttlOffset + 1);
        const flagsField = buffer.readUInt16BE(ttlOffset + 2);
        const flags = {
          dnsSecOK: !!(flagsField & _OPTRecord.DNS_SEC_OK_MASK),
          zero: flagsField & _OPTRecord.NOT_DNS_SEC_OK_MASK
        };
        const options = [];
        while (offset < buffer.length) {
          const code = buffer.readUInt16BE(offset);
          offset += 2;
          const length = buffer.readUInt16BE(offset);
          offset += 2;
          const data = buffer.subarray(offset, offset + length);
          offset += length;
          options.push({
            code,
            data
          });
        }
        header.class = udpPayloadSize;
        header.ttl = 4500;
        return {
          data: new _OPTRecord(header, options, extendedRCode, flags, ednsVersion),
          readBytes: offset - oldOffset
        };
      }
      clone() {
        return new _OPTRecord(this.getRecordRepresentation(), this.options, this.extendedRCode, this.flags, this.ednsVersion);
      }
      dataAsString() {
        return `${this.udpPayloadSize} ${this.extendedRCode} ${this.ednsVersion} ${JSON.stringify(this.flags)} [${this.options.map((opt) => `${opt.code} ${opt.data.toString("base64")}`).join(",")}]`;
      }
      dataEquals(record) {
        return this.udpPayloadSize === record.udpPayloadSize && this.extendedRCode === record.extendedRCode && this.ednsVersion === record.ednsVersion && _OPTRecord.optionsEquality(this.options, record.options) && (0, fast_deep_equal_1.default)(this.flags, record.flags);
      }
      static optionsEquality(a, b) {
        if (a.length !== b.length) {
          return false;
        }
        for (let i = 0; i < a.length; i++) {
          if (a[i].code !== b[i].code) {
            return false;
          } else if (Buffer.compare(a[i].data, b[i].data) !== 0) {
            return false;
          }
        }
        return true;
      }
    };
    exports2.OPTRecord = OPTRecord;
    OPTRecord.EDNS_VERSION = 0;
    OPTRecord.DNS_SEC_OK_MASK = 32768;
    OPTRecord.NOT_DNS_SEC_OK_MASK = 32767;
  }
});

// node_modules/@homebridge/ciao/lib/coder/records/PTRRecord.js
var require_PTRRecord = __commonJS({
  "node_modules/@homebridge/ciao/lib/coder/records/PTRRecord.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: true });
    exports2.PTRRecord = void 0;
    var tslib_1 = (init_tslib_es6(), __toCommonJS(tslib_es6_exports));
    var assert_1 = tslib_1.__importDefault(require("assert"));
    var dns_equal_1 = require_dns_equal();
    var ResourceRecord_1 = require_ResourceRecord();
    var PTRRecord = class _PTRRecord extends ResourceRecord_1.ResourceRecord {
      constructor(name, ptrName, flushFlag, ttl) {
        if (typeof name === "string") {
          super(name, 12, ttl, flushFlag);
        } else {
          (0, assert_1.default)(
            name.type === 12
            /* RType.PTR */
          );
          super(name);
        }
        if (!ptrName.endsWith(".")) {
          ptrName += ".";
        }
        this.ptrName = ptrName;
      }
      getLowerCasedPTRName() {
        return this.lowerCasedPtrName || (this.lowerCasedPtrName = (0, dns_equal_1.dnsLowerCase)(this.ptrName));
      }
      getRDataEncodingLength(coder) {
        return coder.getNameLength(this.ptrName);
      }
      encodeRData(coder, buffer, offset) {
        const oldOffset = offset;
        const ptrNameLength = coder.encodeName(this.ptrName, offset);
        offset += ptrNameLength;
        return offset - oldOffset;
      }
      static decodeData(coder, header, buffer, offset) {
        const oldOffset = offset;
        const decodedName = coder.decodeName(offset);
        offset += decodedName.readBytes;
        return {
          data: new _PTRRecord(header, decodedName.data),
          readBytes: offset - oldOffset
        };
      }
      clone() {
        return new _PTRRecord(this.getRecordRepresentation(), this.ptrName);
      }
      dataAsString() {
        return this.ptrName;
      }
      dataEquals(record) {
        return this.getLowerCasedPTRName() === record.getLowerCasedPTRName();
      }
    };
    exports2.PTRRecord = PTRRecord;
    PTRRecord.DEFAULT_TTL = ResourceRecord_1.ResourceRecord.RR_DEFAULT_TTL;
  }
});

// node_modules/@homebridge/ciao/lib/coder/records/SRVRecord.js
var require_SRVRecord = __commonJS({
  "node_modules/@homebridge/ciao/lib/coder/records/SRVRecord.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: true });
    exports2.SRVRecord = void 0;
    var tslib_1 = (init_tslib_es6(), __toCommonJS(tslib_es6_exports));
    var assert_1 = tslib_1.__importDefault(require("assert"));
    var dns_equal_1 = require_dns_equal();
    var ResourceRecord_1 = require_ResourceRecord();
    var SRVRecord = class _SRVRecord extends ResourceRecord_1.ResourceRecord {
      constructor(name, hostname, port, flushFlag, ttl) {
        if (typeof name === "string") {
          super(name, 33, ttl || _SRVRecord.RR_DEFAULT_TTL_SHORT, flushFlag);
        } else {
          (0, assert_1.default)(
            name.type === 33
            /* RType.SRV */
          );
          super(name);
        }
        if (!hostname.endsWith(".")) {
          this.hostname = hostname + ".";
        } else {
          this.hostname = hostname;
        }
        this.port = port;
        this.priority = 0;
        this.weight = 0;
      }
      getLowerCasedHostname() {
        return this.lowerCasedHostname || (this.lowerCasedHostname = (0, dns_equal_1.dnsLowerCase)(this.hostname));
      }
      getRDataEncodingLength(coder) {
        return 6 + (coder.legacyUnicastEncoding ? coder.getUncompressedNameLength(this.hostname) : coder.getNameLength(this.hostname));
      }
      encodeRData(coder, buffer, offset) {
        const oldOffset = offset;
        buffer.writeUInt16BE(this.priority, offset);
        offset += 2;
        buffer.writeUInt16BE(this.weight, offset);
        offset += 2;
        buffer.writeUInt16BE(this.port, offset);
        offset += 2;
        const hostnameLength = coder.legacyUnicastEncoding ? coder.encodeUncompressedName(this.hostname, offset) : coder.encodeName(this.hostname, offset);
        offset += hostnameLength;
        return offset - oldOffset;
      }
      static decodeData(coder, header, buffer, offset) {
        const oldOffset = offset;
        offset += 2;
        offset += 2;
        const port = buffer.readUInt16BE(offset);
        offset += 2;
        const decodedHostname = coder.decodeName(offset);
        offset += decodedHostname.readBytes;
        return {
          data: new _SRVRecord(header, decodedHostname.data, port),
          readBytes: offset - oldOffset
        };
      }
      clone() {
        return new _SRVRecord(this.getRecordRepresentation(), this.hostname, this.port);
      }
      dataAsString() {
        return `${this.hostname} ${this.port} ${this.priority} ${this.weight}`;
      }
      dataEquals(record) {
        return this.getLowerCasedHostname() === record.getLowerCasedHostname() && this.port === record.port && this.weight === record.weight && this.priority === record.priority;
      }
    };
    exports2.SRVRecord = SRVRecord;
    SRVRecord.DEFAULT_TTL = 120;
  }
});

// node_modules/@homebridge/ciao/lib/coder/records/TXTRecord.js
var require_TXTRecord = __commonJS({
  "node_modules/@homebridge/ciao/lib/coder/records/TXTRecord.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: true });
    exports2.TXTRecord = void 0;
    var tslib_1 = (init_tslib_es6(), __toCommonJS(tslib_es6_exports));
    var assert_1 = tslib_1.__importDefault(require("assert"));
    var ResourceRecord_1 = require_ResourceRecord();
    var TXTRecord = class _TXTRecord extends ResourceRecord_1.ResourceRecord {
      constructor(name, txt, flushFlag, ttl) {
        if (typeof name === "string") {
          super(name, 16, ttl, flushFlag);
        } else {
          (0, assert_1.default)(
            name.type === 16
            /* RType.TXT */
          );
          super(name);
        }
        this.txt = txt.length === 0 ? [Buffer.from([])] : txt;
      }
      getRDataEncodingLength() {
        let length = 0;
        for (const buffer of this.txt) {
          length += 1 + buffer.length;
          (0, assert_1.default)(buffer.length <= 255, "One txt character-string can only have a length of 255 chars");
        }
        return length;
      }
      encodeRData(coder, buffer, offset) {
        const oldOffset = offset;
        for (const txt of this.txt) {
          buffer.writeUInt8(txt.length, offset++);
          txt.copy(buffer, offset);
          offset += txt.length;
        }
        return offset - oldOffset;
      }
      clone() {
        return new _TXTRecord(this.getRecordRepresentation(), this.txt);
      }
      dataAsString() {
        return `[${this.txt.map((line) => `${line.toString("base64")}`).join(",")}]`;
      }
      dataEquals(record) {
        if (this.txt.length !== record.txt.length) {
          return false;
        }
        for (let i = 0; i < this.txt.length; i++) {
          if (Buffer.compare(this.txt[i], record.txt[i]) !== 0) {
            return false;
          }
        }
        return true;
      }
      static decodeData(coder, header, buffer, offset) {
        const oldOffset = offset;
        const txtData = [];
        while (offset < buffer.length) {
          const length = buffer.readUInt8(offset++);
          txtData.push(buffer.subarray(offset, offset + length));
          offset += length;
        }
        return {
          data: new _TXTRecord(header, txtData),
          readBytes: offset - oldOffset
        };
      }
    };
    exports2.TXTRecord = TXTRecord;
    TXTRecord.DEFAULT_TTL = ResourceRecord_1.ResourceRecord.RR_DEFAULT_TTL;
  }
});

// node_modules/@homebridge/ciao/lib/coder/records/index.js
var require_records = __commonJS({
  "node_modules/@homebridge/ciao/lib/coder/records/index.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: true });
    var ResourceRecord_1 = require_ResourceRecord();
    var AAAARecord_1 = require_AAAARecord();
    var ARecord_1 = require_ARecord();
    var CNAMERecord_1 = require_CNAMERecord();
    var NSECRecord_1 = require_NSECRecord();
    var OPTRecord_1 = require_OPTRecord();
    var PTRRecord_1 = require_PTRRecord();
    var SRVRecord_1 = require_SRVRecord();
    var TXTRecord_1 = require_TXTRecord();
    ResourceRecord_1.ResourceRecord.typeToRecordDecoder.set(28, AAAARecord_1.AAAARecord.decodeData);
    ResourceRecord_1.ResourceRecord.typeToRecordDecoder.set(1, ARecord_1.ARecord.decodeData);
    ResourceRecord_1.ResourceRecord.typeToRecordDecoder.set(5, CNAMERecord_1.CNAMERecord.decodeData);
    ResourceRecord_1.ResourceRecord.typeToRecordDecoder.set(47, NSECRecord_1.NSECRecord.decodeData);
    ResourceRecord_1.ResourceRecord.typeToRecordDecoder.set(12, PTRRecord_1.PTRRecord.decodeData);
    ResourceRecord_1.ResourceRecord.typeToRecordDecoder.set(33, SRVRecord_1.SRVRecord.decodeData);
    ResourceRecord_1.ResourceRecord.typeToRecordDecoder.set(41, OPTRecord_1.OPTRecord.decodeData);
    ResourceRecord_1.ResourceRecord.typeToRecordDecoder.set(16, TXTRecord_1.TXTRecord.decodeData);
  }
});

// node_modules/@homebridge/ciao/lib/NetworkManager.js
var require_NetworkManager = __commonJS({
  "node_modules/@homebridge/ciao/lib/NetworkManager.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: true });
    exports2.NetworkManager = exports2.NetworkManagerEvent = exports2.WifiState = exports2.IPFamily = void 0;
    var tslib_1 = (init_tslib_es6(), __toCommonJS(tslib_es6_exports));
    var assert_1 = tslib_1.__importDefault(require("assert"));
    var child_process_1 = tslib_1.__importDefault(require("child_process"));
    var debug_1 = tslib_1.__importDefault(require_src());
    var events_1 = require("events");
    var fast_deep_equal_1 = tslib_1.__importDefault(require_fast_deep_equal());
    var net_1 = tslib_1.__importDefault(require("net"));
    var os_1 = tslib_1.__importDefault(require("os"));
    var domain_formatter_1 = require_domain_formatter();
    var debug = (0, debug_1.default)("ciao:NetworkManager");
    var IPFamily;
    (function(IPFamily2) {
      IPFamily2["IPv4"] = "IPv4";
      IPFamily2["IPv6"] = "IPv6";
    })(IPFamily || (exports2.IPFamily = IPFamily = {}));
    var WifiState;
    (function(WifiState2) {
      WifiState2[WifiState2["UNDEFINED"] = 0] = "UNDEFINED";
      WifiState2[WifiState2["NOT_A_WIFI_INTERFACE"] = 1] = "NOT_A_WIFI_INTERFACE";
      WifiState2[WifiState2["NOT_ASSOCIATED"] = 2] = "NOT_ASSOCIATED";
      WifiState2[WifiState2["CONNECTED"] = 3] = "CONNECTED";
    })(WifiState || (exports2.WifiState = WifiState = {}));
    var NetworkManagerEvent;
    (function(NetworkManagerEvent2) {
      NetworkManagerEvent2["NETWORK_UPDATE"] = "network-update";
    })(NetworkManagerEvent || (exports2.NetworkManagerEvent = NetworkManagerEvent = {}));
    var NetworkManager = class _NetworkManager extends events_1.EventEmitter {
      constructor(options) {
        super();
        this.currentInterfaces = /* @__PURE__ */ new Map();
        this.loopbackInterfaces = /* @__PURE__ */ new Map();
        this.setMaxListeners(100);
        if (options && options.interface) {
          let interfaces;
          if (typeof options.interface === "string") {
            interfaces = [options.interface];
          } else if (Array.isArray(options.interface)) {
            interfaces = options.interface;
          } else {
            throw new Error("Found invalid type for 'interfaces' NetworkManager option!");
          }
          const restrictedInterfaces = [];
          for (const iface of interfaces) {
            if (net_1.default.isIP(iface)) {
              const interfaceName = _NetworkManager.resolveInterface(iface);
              if (interfaceName) {
                restrictedInterfaces.push(interfaceName);
              } else {
                console.log("CIAO: Interface was specified as ip (%s), though couldn't find a matching interface for the given address.", options.interface);
              }
            } else {
              restrictedInterfaces.push(iface);
            }
          }
          if (restrictedInterfaces.length === 0) {
            console.log("CIAO: 'restrictedInterfaces' array was empty. Going to fallback to bind on all available interfaces.");
          } else {
            this.restrictedInterfaces = restrictedInterfaces;
          }
        }
        this.excludeIpv6 = !!(options && options.excludeIpv6);
        this.excludeIpv6Only = this.excludeIpv6 || !!(options && options.excludeIpv6Only);
        if (options) {
          debug("Created NetworkManager with options: %s", JSON.stringify(options));
        }
        this.initPromise = new Promise((resolve) => {
          this.getCurrentNetworkInterfaces().then((map) => {
            this.currentInterfaces = map;
            const otherInterfaces = Object.keys(os_1.default.networkInterfaces());
            const interfaceNames = [];
            for (const name of this.currentInterfaces.keys()) {
              interfaceNames.push(name);
              const index = otherInterfaces.indexOf(name);
              if (index !== -1) {
                otherInterfaces.splice(index, 1);
              }
            }
            debug("Initial networks [%s] ignoring [%s]", interfaceNames.join(", "), otherInterfaces.join(", "));
            this.initPromise = void 0;
            resolve();
            this.scheduleNextJob();
          });
        });
      }
      async waitForInit() {
        if (this.initPromise) {
          await this.initPromise;
        }
      }
      shutdown() {
        if (this.currentTimer) {
          clearTimeout(this.currentTimer);
          this.currentTimer = void 0;
        }
        this.removeAllListeners();
      }
      getInterfaceMap() {
        if (this.initPromise) {
          assert_1.default.fail("Not yet initialized!");
        }
        return this.currentInterfaces;
      }
      getInterface(name) {
        if (this.initPromise) {
          assert_1.default.fail("Not yet initialized!");
        }
        return this.currentInterfaces.get(name);
      }
      isLoopbackNetaddressV4(netaddress) {
        for (const networkInterface of this.loopbackInterfaces.values()) {
          if (networkInterface.ipv4Netaddress === netaddress) {
            return true;
          }
        }
        return false;
      }
      scheduleNextJob() {
        this.currentTimer = setTimeout(this.checkForNewInterfaces.bind(this), _NetworkManager.POLLING_TIME);
        this.currentTimer.unref();
      }
      async checkForNewInterfaces() {
        const latestInterfaces = await this.getCurrentNetworkInterfaces();
        if (!this.currentTimer) {
          return;
        }
        let added = void 0;
        let removed = void 0;
        let changes = void 0;
        for (const [name, networkInterface] of latestInterfaces) {
          const currentInterface = this.currentInterfaces.get(name);
          if (currentInterface) {
            if (!(0, fast_deep_equal_1.default)(currentInterface, networkInterface)) {
              const change = {
                name
              };
              if (currentInterface.ipv4 !== networkInterface.ipv4) {
                if (currentInterface.ipv4) {
                  change.outdatedIpv4 = currentInterface.ipv4;
                }
                if (networkInterface.ipv4) {
                  change.updatedIpv4 = networkInterface.ipv4;
                }
              }
              if (currentInterface.ipv6 !== networkInterface.ipv6) {
                if (currentInterface.ipv6) {
                  change.outdatedIpv6 = currentInterface.ipv6;
                }
                if (networkInterface.ipv6) {
                  change.updatedIpv6 = networkInterface.ipv6;
                }
              }
              if (currentInterface.globallyRoutableIpv6 !== networkInterface.globallyRoutableIpv6) {
                if (currentInterface.globallyRoutableIpv6) {
                  change.outdatedGloballyRoutableIpv6 = currentInterface.globallyRoutableIpv6;
                }
                if (networkInterface.globallyRoutableIpv6) {
                  change.updatedGloballyRoutableIpv6 = networkInterface.globallyRoutableIpv6;
                }
              }
              if (currentInterface.uniqueLocalIpv6 !== networkInterface.uniqueLocalIpv6) {
                if (currentInterface.uniqueLocalIpv6) {
                  change.outdatedUniqueLocalIpv6 = currentInterface.uniqueLocalIpv6;
                }
                if (networkInterface.uniqueLocalIpv6) {
                  change.updatedUniqueLocalIpv6 = networkInterface.uniqueLocalIpv6;
                }
              }
              this.currentInterfaces.set(name, networkInterface);
              if (networkInterface.loopback) {
                this.loopbackInterfaces.set(name, networkInterface);
              }
              (changes !== null && changes !== void 0 ? changes : changes = []).push(change);
            }
          } else {
            this.currentInterfaces.set(name, networkInterface);
            if (networkInterface.loopback) {
              this.loopbackInterfaces.set(name, networkInterface);
            }
            (added !== null && added !== void 0 ? added : added = []).push(networkInterface);
          }
        }
        if (this.currentInterfaces.size !== latestInterfaces.size) {
          for (const [name, networkInterface] of this.currentInterfaces) {
            if (!latestInterfaces.has(name)) {
              this.currentInterfaces.delete(name);
              this.loopbackInterfaces.delete(name);
              (removed !== null && removed !== void 0 ? removed : removed = []).push(networkInterface);
            }
          }
        }
        if (added || removed || changes) {
          const addedString = added ? added.map((iface) => iface.name).join(",") : "";
          const removedString = removed ? removed.map((iface) => iface.name).join(",") : "";
          const changesString = changes ? changes.map((iface) => {
            let string = `{ name: ${iface.name} `;
            if (iface.outdatedIpv4 || iface.updatedIpv4) {
              string += `, ${iface.outdatedIpv4} -> ${iface.updatedIpv4} `;
            }
            if (iface.outdatedIpv6 || iface.updatedIpv6) {
              string += `, ${iface.outdatedIpv6} -> ${iface.updatedIpv6} `;
            }
            if (iface.outdatedGloballyRoutableIpv6 || iface.updatedGloballyRoutableIpv6) {
              string += `, ${iface.outdatedGloballyRoutableIpv6} -> ${iface.updatedGloballyRoutableIpv6} `;
            }
            if (iface.outdatedUniqueLocalIpv6 || iface.updatedUniqueLocalIpv6) {
              string += `, ${iface.outdatedUniqueLocalIpv6} -> ${iface.updatedUniqueLocalIpv6} `;
            }
            return string + "}";
          }).join(",") : "";
          debug("Detected network changes: added: [%s], removed: [%s], changes: [%s]!", addedString, removedString, changesString);
          this.emit("network-update", {
            added,
            removed,
            changes
          });
        }
        this.scheduleNextJob();
      }
      async getCurrentNetworkInterfaces() {
        let names;
        if (this.restrictedInterfaces) {
          names = this.restrictedInterfaces;
          const loopback = _NetworkManager.getLoopbackInterface();
          if (!names.includes(loopback)) {
            names.push(loopback);
          }
        } else {
          try {
            names = await _NetworkManager.getNetworkInterfaceNames();
          } catch (error) {
            debug(`WARNING Detecting network interfaces for platform '${os_1.default.platform()}' failed. Trying to assume network interfaces! (${error.message})`);
            names = _NetworkManager.assumeNetworkInterfaceNames();
          }
        }
        const interfaces = /* @__PURE__ */ new Map();
        const networkInterfaces = os_1.default.networkInterfaces();
        for (const name of names) {
          const infos = networkInterfaces[name];
          if (!infos) {
            continue;
          }
          let ipv4Info = void 0;
          let ipv6Info = void 0;
          let routableIpv6Info = void 0;
          let uniqueLocalIpv6Info = void 0;
          let internal = false;
          for (const info of infos) {
            if (info.internal) {
              internal = true;
            }
            if ((info.family === "IPv4" || info.family === 4) && !ipv4Info) {
              ipv4Info = info;
            } else if (info.family === "IPv6" || info.family === 6) {
              if (this.excludeIpv6) {
                continue;
              }
              if (info.scopeid && !ipv6Info) {
                ipv6Info = info;
              } else if (info.scopeid === 0) {
                if (info.address.startsWith("fc") || info.address.startsWith("fd")) {
                  if (!uniqueLocalIpv6Info) {
                    uniqueLocalIpv6Info = info;
                  }
                } else if (!routableIpv6Info) {
                  routableIpv6Info = info;
                }
              }
            }
            if (ipv4Info && ipv6Info && routableIpv6Info && uniqueLocalIpv6Info) {
              break;
            }
          }
          if (!ipv4Info && !ipv6Info) {
            debug("Skipping interface '%s': no usable IPv4 or IPv6 address", name);
            continue;
          }
          if (this.excludeIpv6Only && !ipv4Info) {
            continue;
          }
          const networkInterface = {
            name,
            loopback: internal,
            mac: (ipv4Info === null || ipv4Info === void 0 ? void 0 : ipv4Info.mac) || (ipv6Info === null || ipv6Info === void 0 ? void 0 : ipv6Info.mac)
          };
          if (ipv4Info) {
            networkInterface.ipv4 = ipv4Info.address;
            networkInterface.ip4Netmask = ipv4Info.netmask;
            networkInterface.ipv4Netaddress = (0, domain_formatter_1.getNetAddress)(ipv4Info.address, ipv4Info.netmask);
          }
          if (ipv6Info) {
            networkInterface.ipv6 = ipv6Info.address;
            networkInterface.ipv6Netmask = ipv6Info.netmask;
          }
          if (routableIpv6Info) {
            networkInterface.globallyRoutableIpv6 = routableIpv6Info.address;
            networkInterface.globallyRoutableIpv6Netmask = routableIpv6Info.netmask;
          }
          if (uniqueLocalIpv6Info) {
            networkInterface.uniqueLocalIpv6 = uniqueLocalIpv6Info.address;
            networkInterface.uniqueLocalIpv6Netmask = uniqueLocalIpv6Info.netmask;
          }
          interfaces.set(name, networkInterface);
        }
        return interfaces;
      }
      static resolveInterface(address) {
        let interfaceName;
        outer: for (const [name, infoArray] of Object.entries(os_1.default.networkInterfaces())) {
          for (const info of infoArray !== null && infoArray !== void 0 ? infoArray : []) {
            if (info.address === address) {
              interfaceName = name;
              break outer;
            }
          }
        }
        return interfaceName;
      }
      static async getNetworkInterfaceNames() {
        let promise;
        switch (os_1.default.platform()) {
          case "win32":
            promise = _NetworkManager.getWindowsNetworkInterfaces();
            break;
          case "linux": {
            promise = _NetworkManager.getLinuxNetworkInterfaces();
            break;
          }
          case "darwin":
            promise = _NetworkManager.getDarwinNetworkInterfaces();
            break;
          case "freebsd": {
            promise = _NetworkManager.getFreeBSDNetworkInterfaces();
            break;
          }
          case "openbsd":
          case "sunos": {
            promise = _NetworkManager.getOpenBSD_SUNOS_NetworkInterfaces();
            break;
          }
          default:
            debug("Found unsupported platform %s", os_1.default.platform());
            return Promise.reject(new Error("unsupported platform!"));
        }
        let names;
        try {
          names = await promise;
        } catch (error) {
          if (error.message !== _NetworkManager.NOTHING_FOUND_MESSAGE) {
            throw error;
          }
          names = [];
        }
        const loopback = _NetworkManager.getLoopbackInterface();
        if (!names.includes(loopback)) {
          names.unshift(loopback);
        }
        return promise;
      }
      static assumeNetworkInterfaceNames() {
        const names = [];
        Object.entries(os_1.default.networkInterfaces()).forEach(([name, infos]) => {
          for (const info of infos !== null && infos !== void 0 ? infos : []) {
            if (info.internal || (info.family === "IPv4" || info.family === 4) || (info.family === "IPv6" || info.family === 6) && info.scopeid === 0) {
              if (!names.includes(name)) {
                names.push(name);
              }
              break;
            }
          }
        });
        return names;
      }
      static getLoopbackInterface() {
        for (const [name, infos] of Object.entries(os_1.default.networkInterfaces())) {
          for (const info of infos !== null && infos !== void 0 ? infos : []) {
            if (info.internal) {
              return name;
            }
          }
        }
        throw new Error("Could not detect loopback interface!");
      }
      static getWindowsNetworkInterfaces() {
        return new Promise((resolve, reject) => {
          child_process_1.default.exec('arp -a | findstr /C:"---"', { windowsHide: true }, (error, stdout) => {
            if (error) {
              reject(error);
              return;
            }
            const lines = stdout.split(os_1.default.EOL);
            const addresses = [];
            for (let i = 0; i < lines.length - 1; i++) {
              const line = lines[i].trim().split(" ");
              if (line[line.length - 3]) {
                addresses.push(line[line.length - 3]);
              } else {
                debug(`WINDOWS: Failed to read interface name from line ${i}: '${lines[i]}'`);
              }
            }
            const names = [];
            for (const address of addresses) {
              const name = _NetworkManager.resolveInterface(address);
              if (name) {
                if (!names.includes(name)) {
                  names.push(name);
                }
              } else {
                debug(`WINDOWS: Couldn't resolve to an interface name from '${address}'`);
              }
            }
            if (names.length) {
              resolve(names);
            } else {
              reject(new Error(_NetworkManager.NOTHING_FOUND_MESSAGE));
            }
          });
        });
      }
      static getDarwinNetworkInterfaces() {
        return new Promise((resolve, reject) => {
          child_process_1.default.exec("arp -a -n -l", { windowsHide: true }, async (error, stdout) => {
            if (error) {
              reject(error);
              return;
            }
            const lines = stdout.split(os_1.default.EOL);
            const names = [];
            for (let i = 1; i < lines.length - 1; i++) {
              const interfaceName = lines[i].trim().split(_NetworkManager.SPACE_PATTERN)[4];
              if (!interfaceName) {
                debug(`DARWIN: Failed to read interface name from line ${i}: '${lines[i]}'`);
                continue;
              }
              if (!names.includes(interfaceName)) {
                names.push(interfaceName);
              }
            }
            const promises = [];
            for (const name of names) {
              const promise = _NetworkManager.getDarwinWifiNetworkState(name).then((state) => {
                if (state !== 1 && state !== 3) {
                  const index = names.indexOf(name);
                  if (index !== -1) {
                    names.splice(index, 1);
                  }
                }
              });
              promises.push(promise);
            }
            await Promise.all(promises);
            if (names.length) {
              resolve(names);
            } else {
              reject(new Error(_NetworkManager.NOTHING_FOUND_MESSAGE));
            }
          });
        });
      }
      static getLinuxNetworkInterfaces() {
        return new Promise((resolve, reject) => {
          child_process_1.default.exec("ip -o link show", { windowsHide: true }, (error, stdout) => {
            if (error) {
              if (error.message.includes("ip: not found")) {
                debug("LINUX: ip was not found on the system. Falling back to assuming network interfaces!");
                resolve(_NetworkManager.assumeNetworkInterfaceNames());
                return;
              }
              reject(error);
              return;
            }
            const lines = stdout.split(os_1.default.EOL);
            const names = [];
            for (let i = 0; i < lines.length - 1; i++) {
              const parts = lines[i].trim().split(_NetworkManager.SPACE_PATTERN);
              if (parts.length < 3 || !parts[1] || !parts[2]) {
                debug(`LINUX: Failed to parse interface from line ${i}: '${lines[i]}'`);
                continue;
              }
              const interfaceName = parts[1].replace(/:$/, "");
              if (!interfaceName) {
                debug(`LINUX: Failed to read interface name from line ${i}: '${lines[i]}'`);
                continue;
              }
              if (parts[2].includes("LOOPBACK")) {
                continue;
              }
              if (!names.includes(interfaceName)) {
                names.push(interfaceName);
              }
            }
            if (names.length) {
              resolve(names);
            } else {
              reject(new Error(_NetworkManager.NOTHING_FOUND_MESSAGE));
            }
          });
        });
      }
      static getFreeBSDNetworkInterfaces() {
        return new Promise((resolve, reject) => {
          child_process_1.default.exec("arp -a -n", { windowsHide: true }, (error, stdout) => {
            if (error) {
              reject(error);
              return;
            }
            const lines = stdout.split(os_1.default.EOL);
            const names = [];
            for (let i = 0; i < lines.length - 1; i++) {
              const interfaceName = lines[i].trim().split(_NetworkManager.SPACE_PATTERN)[5];
              if (!interfaceName) {
                debug(`FreeBSD: Failed to read interface name from line ${i}: '${lines[i]}'`);
                continue;
              }
              if (!names.includes(interfaceName)) {
                names.push(interfaceName);
              }
            }
            if (names.length) {
              resolve(names);
            } else {
              reject(new Error(_NetworkManager.NOTHING_FOUND_MESSAGE));
            }
          });
        });
      }
      static getOpenBSD_SUNOS_NetworkInterfaces() {
        return new Promise((resolve, reject) => {
          child_process_1.default.exec("arp -a -n", { windowsHide: true }, (error, stdout) => {
            if (error) {
              reject(error);
              return;
            }
            const interfaceArrayOffset = os_1.default.platform() === "sunos" ? 0 : 2;
            const lines = stdout.split(os_1.default.EOL);
            const names = [];
            for (let i = 1; i < lines.length - 1; i++) {
              const interfaceName = lines[i].trim().split(_NetworkManager.SPACE_PATTERN)[interfaceArrayOffset];
              if (!interfaceName) {
                debug(`${os_1.default.platform()}: Failed to read interface name from line ${i}: '${lines[i]}'`);
                continue;
              }
              if (!names.includes(interfaceName)) {
                names.push(interfaceName);
              }
            }
            if (names.length) {
              resolve(names);
            } else {
              reject(new Error(_NetworkManager.NOTHING_FOUND_MESSAGE));
            }
          });
        });
      }
      static getDarwinWifiNetworkState(name) {
        return new Promise((resolve) => {
          child_process_1.default.exec("networksetup -getairportnetwork " + name, { windowsHide: true }, (error, stdout) => {
            if (error) {
              if (stdout.includes("not a Wi-Fi interface")) {
                resolve(
                  1
                  /* WifiState.NOT_A_WIFI_INTERFACE */
                );
                return;
              }
              console.log(`CIAO WARN: While checking networksetup for ${name} encountered an error (${error.message}) with output: ${stdout.replace(os_1.default.EOL, "; ")}`);
              resolve(
                0
                /* WifiState.UNDEFINED */
              );
              return;
            }
            let wifiState = 0;
            if (stdout.includes("not a Wi-Fi interface")) {
              wifiState = 1;
            } else if (stdout.includes("Current Wi-Fi Network")) {
              wifiState = 3;
            } else if (stdout.includes("not associated")) {
              wifiState = 2;
            } else if (stdout.includes("All Wi-Fi network services are disabled")) {
              wifiState = 1;
            } else {
              console.log(`CIAO WARN: While checking networksetup for ${name} encountered an unknown output: ${stdout.replace(os_1.default.EOL, "; ")}`);
            }
            resolve(wifiState);
          });
        });
      }
    };
    exports2.NetworkManager = NetworkManager;
    NetworkManager.SPACE_PATTERN = /\s+/g;
    NetworkManager.NOTHING_FOUND_MESSAGE = "no interfaces found";
    NetworkManager.POLLING_TIME = 15 * 1e3;
  }
});

// node_modules/@homebridge/ciao/lib/CiaoService.js
var require_CiaoService = __commonJS({
  "node_modules/@homebridge/ciao/lib/CiaoService.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: true });
    exports2.CiaoService = exports2.InternalServiceEvent = exports2.ServiceEvent = exports2.ServiceState = exports2.ServiceType = void 0;
    var tslib_1 = (init_tslib_es6(), __toCommonJS(tslib_es6_exports));
    var assert_1 = tslib_1.__importDefault(require("assert"));
    var debug_1 = tslib_1.__importDefault(require_src());
    var events_1 = require("events");
    var net_1 = tslib_1.__importDefault(require("net"));
    var AAAARecord_1 = require_AAAARecord();
    var ARecord_1 = require_ARecord();
    var NSECRecord_1 = require_NSECRecord();
    var PTRRecord_1 = require_PTRRecord();
    var SRVRecord_1 = require_SRVRecord();
    var TXTRecord_1 = require_TXTRecord();
    var ResourceRecord_1 = require_ResourceRecord();
    var index_1 = require_lib();
    var NetworkManager_1 = require_NetworkManager();
    var dns_equal_1 = require_dns_equal();
    var domainFormatter = tslib_1.__importStar(require_domain_formatter());
    var domain_formatter_1 = require_domain_formatter();
    var debug = (0, debug_1.default)("ciao:CiaoService");
    var numberedServiceNamePattern = /^(.*) \((\d+)\)$/;
    var numberedHostnamePattern = /^(.*)-\((\d+)\)(\.\w{2,}.)$/;
    var ServiceType;
    (function(ServiceType2) {
      ServiceType2["AIRDROP"] = "airdrop";
      ServiceType2["AIRPLAY"] = "airplay";
      ServiceType2["AIRPORT"] = "airport";
      ServiceType2["COMPANION_LINK"] = "companion-link";
      ServiceType2["DACP"] = "dacp";
      ServiceType2["HAP"] = "hap";
      ServiceType2["HOMEKIT"] = "homekit";
      ServiceType2["HTTP"] = "http";
      ServiceType2["HTTP_ALT"] = "http_alt";
      ServiceType2["IPP"] = "ipp";
      ServiceType2["IPPS"] = "ipps";
      ServiceType2["RAOP"] = "raop";
      ServiceType2["scanner"] = "scanner";
      ServiceType2["TOUCH_ABLE"] = "touch-able";
      ServiceType2["DNS_SD"] = "dns-sd";
      ServiceType2["PRINTER"] = "printer";
    })(ServiceType || (exports2.ServiceType = ServiceType = {}));
    var ServiceState;
    (function(ServiceState2) {
      ServiceState2["UNANNOUNCED"] = "unannounced";
      ServiceState2["PROBING"] = "probing";
      ServiceState2["PROBED"] = "probed";
      ServiceState2["ANNOUNCING"] = "announcing";
      ServiceState2["ANNOUNCED"] = "announced";
    })(ServiceState || (exports2.ServiceState = ServiceState = {}));
    var ServiceEvent;
    (function(ServiceEvent2) {
      ServiceEvent2["NAME_CHANGED"] = "name-change";
      ServiceEvent2["HOSTNAME_CHANGED"] = "hostname-change";
    })(ServiceEvent || (exports2.ServiceEvent = ServiceEvent = {}));
    var InternalServiceEvent;
    (function(InternalServiceEvent2) {
      InternalServiceEvent2["PUBLISH"] = "publish";
      InternalServiceEvent2["UNPUBLISH"] = "unpublish";
      InternalServiceEvent2["REPUBLISH"] = "republish";
      InternalServiceEvent2["RECORD_UPDATE"] = "records-update";
      InternalServiceEvent2["RECORD_UPDATE_ON_INTERFACE"] = "records-update-interface";
    })(InternalServiceEvent || (exports2.InternalServiceEvent = InternalServiceEvent = {}));
    var CiaoService = class _CiaoService extends events_1.EventEmitter {
      /**
       * Constructs a new service. Please use {@link Responder.createService} to create new service.
       * When calling the constructor a callee must listen to certain events in order to provide
       * correct functionality.
       * @private used by the Responder instance to create a new service
       */
      constructor(networkManager, options) {
        super();
        this.serviceState = "unannounced";
        this.destroyed = false;
        (0, assert_1.default)(networkManager, "networkManager is required");
        (0, assert_1.default)(options, "parameters options is required");
        (0, assert_1.default)(options.name, "service options parameter 'name' is required");
        (0, assert_1.default)(options.type, "service options parameter 'type' is required");
        (0, assert_1.default)(options.type.length <= 15, "service options parameter 'type' must not be longer than 15 characters");
        this.networkManager = networkManager;
        this.name = options.name;
        this.type = options.type;
        this.subTypes = options.subtypes;
        this.protocol = options.protocol || "tcp";
        this.serviceDomain = options.domain || "local";
        this.fqdn = this.formatFQDN();
        this.loweredFqdn = (0, dns_equal_1.dnsLowerCase)(this.fqdn);
        this.typePTR = domainFormatter.stringify({
          type: this.type,
          protocol: this.protocol,
          domain: this.serviceDomain
        });
        this.loweredTypePTR = (0, dns_equal_1.dnsLowerCase)(this.typePTR);
        if (this.subTypes) {
          this.subTypePTRs = this.subTypes.map((subtype) => domainFormatter.stringify({
            subtype,
            type: this.type,
            protocol: this.protocol,
            domain: this.serviceDomain
          })).map(dns_equal_1.dnsLowerCase);
        }
        this.hostname = domainFormatter.formatHostname(options.hostname || this.name, this.serviceDomain).replace(/ /g, "-");
        this.loweredHostname = (0, dns_equal_1.dnsLowerCase)(this.hostname);
        this.port = options.port;
        if (options.restrictedAddresses) {
          (0, assert_1.default)(options.restrictedAddresses.length, "The service property 'restrictedAddresses' cannot be an empty array!");
          this.restrictedAddresses = /* @__PURE__ */ new Map();
          for (const entry of options.restrictedAddresses) {
            if (net_1.default.isIP(entry)) {
              if (entry === "0.0.0.0" || entry === "::") {
                throw new Error(`[${this.fqdn}] Unspecified ip address (${entry}) cannot be used to restrict on to!`);
              }
              const interfaceName = NetworkManager_1.NetworkManager.resolveInterface(entry);
              if (!interfaceName) {
                throw new Error(`[${this.fqdn}] Could not restrict service to address ${entry} as we could not resolve it to an interface name!`);
              }
              const current = this.restrictedAddresses.get(interfaceName);
              if (current) {
                if (current.length && !current.includes(entry)) {
                  current.push(entry);
                }
              } else {
                this.restrictedAddresses.set(interfaceName, [entry]);
              }
            } else {
              this.restrictedAddresses.set(entry, []);
            }
          }
        }
        this.disableIpv6 = options.disabledIpv6;
        this.txt = options.txt ? _CiaoService.txtBuffersFromRecord(options.txt) : [];
        this.incrementName(true);
      }
      /**
       * This method start the advertising process of the service:
       *  - The service name (and hostname) will be probed unique on all interfaces (as defined in RFC 6762 8.1).
       *  - Once probed unique the service will be announced (as defined in RFC 6762 8.3).
       *
       *  The returned promise resolves once the last announcement packet was successfully sent on all network interfaces.
       *  The promise might be rejected caused by one of the following reasons:
       *    - A probe query could not be sent successfully
       *    - Prober could not find a unique service name while trying for a minute (timeout)
       *    - One of the announcement packets could not be sent successfully
       */
      advertise() {
        (0, assert_1.default)(!this.destroyed, "Cannot publish destroyed service!");
        (0, assert_1.default)(this.port, "Service port must be defined before advertising the service on the network!");
        if (this.listeners(
          "name-change"
          /* ServiceEvent.NAME_CHANGED */
        ).length === 0) {
          debug("[%s] WARN: No listeners found for a potential name change on the 'name-change' event!", this.name);
        }
        return new Promise((resolve, reject) => {
          this.emit("publish", (error) => error ? reject(error) : resolve());
        });
      }
      /**
       * This method will remove the advertisement for the service on all connected network interfaces.
       * If the service is still in the Probing state, probing will simply be cancelled.
       *
       * @returns Promise will resolve once the last goodbye packet was sent out
       */
      end() {
        (0, assert_1.default)(!this.destroyed, "Cannot end destroyed service!");
        if (this.serviceState === "unannounced") {
          return Promise.resolve();
        }
        return new Promise((resolve, reject) => {
          this.emit("unpublish", (error) => error ? reject(error) : resolve());
        });
      }
      /**
       * This method must be called if you want to free the memory used by this service.
       * The service instance is not usable anymore after this call.
       *
       * If the service is still announced, the service will first be removed
       * from the network by calling {@link end}.
       *
       * @returns
       */
      async destroy() {
        const endPromise = this.end();
        this.destroyed = true;
        try {
          await endPromise;
        } catch (error) {
          this.destroyed = false;
          throw error;
        }
        this.removeAllListeners();
      }
      /**
       * Internal lifecycle query used by {@link Responder} to avoid directly reading private state.
       * @private
       */
      isDestroyed() {
        return this.destroyed;
      }
      /**
       * @returns The fully qualified domain name of the service, used to identify the service.
       */
      getFQDN() {
        return this.fqdn;
      }
      /**
       * @returns The service type pointer.
       */
      getTypePTR() {
        return this.typePTR;
      }
      /**
       * @returns Array of subtype pointers (undefined if no subtypes are specified).
       */
      getLowerCasedSubtypePTRs() {
        return this.subTypePTRs;
      }
      /**
       * @returns The current hostname of the service.
       */
      getHostname() {
        return this.hostname;
      }
      /**
       * @returns The port the service is advertising for.
       * {@code -1} is returned when the port is not yet set.
       */
      getPort() {
        return this.port || -1;
      }
      /**
       * @returns The current TXT of the service represented as Buffer array.
       * @private There is not need for this to be public API
       */
      getTXT() {
        return this.txt;
      }
      /**
       * @private used for internal comparison {@link dnsLowerCase}
       */
      getLowerCasedFQDN() {
        return this.loweredFqdn;
      }
      /**
       * @private used for internal comparison {@link dnsLowerCase}
       */
      getLowerCasedTypePTR() {
        return this.loweredTypePTR;
      }
      /**
       * @private used for internal comparison {@link dnsLowerCase}
       */
      getLowerCasedHostname() {
        return this.loweredHostname;
      }
      /**
       * Sets or updates the txt of the service.
       *
       * @param {ServiceTxt} txt - The updated txt record.
       * @param {boolean} silent - If set to true no announcement is sent for the updated record.
       */
      updateTxt(txt, silent = false) {
        (0, assert_1.default)(!this.destroyed, "Cannot update destroyed service!");
        (0, assert_1.default)(txt, "txt cannot be undefined");
        this.txt = _CiaoService.txtBuffersFromRecord(txt);
        debug("[%s] Updating txt record%s...", this.name, silent ? " silently" : "");
        if (this.serviceState === "announcing") {
          this.rebuildServiceRecords();
          if (silent) {
            return;
          }
          if (this.currentAnnouncer.hasSentLastAnnouncement()) {
            this.currentAnnouncer.awaitAnnouncement().then(() => {
              this.queueTxtUpdate();
            });
          }
        } else if (this.serviceState === "announced") {
          this.rebuildServiceRecords();
          if (silent) {
            return;
          }
          this.queueTxtUpdate();
        }
      }
      queueTxtUpdate() {
        if (this.txtTimer) {
          return;
        } else {
          this.txtTimer = setTimeout(() => {
            this.txtTimer = void 0;
            if (this.serviceState !== "announced") {
              return;
            }
            this.emit("records-update", {
              answers: [this.txtRecord()],
              additionals: [this.serviceNSECRecord()]
            });
          }, 50);
          this.txtTimer.unref();
        }
      }
      /**
       * Sets or updates the port of the service.
       * A new port number can only be set when the service is still UNANNOUNCED.
       * Otherwise, an assertion error will be thrown.
       *
       * @param {number} port - The new port number.
       */
      updatePort(port) {
        (0, assert_1.default)(this.serviceState === "unannounced", "Port number cannot be changed when service is already advertised!");
        this.port = port;
      }
      /**
       * This method updates the name of the service.
       * @param name - The new service name.
       * @private Currently not public API and only used for bonjour conformance testing.
       */
      updateName(name) {
        if (this.serviceState === "unannounced") {
          this.name = name;
          this.fqdn = this.formatFQDN();
          this.loweredFqdn = (0, dns_equal_1.dnsLowerCase)(this.fqdn);
          return Promise.resolve();
        } else {
          return this.end().then(() => {
            this.name = name;
            this.fqdn = this.formatFQDN();
            this.loweredFqdn = (0, dns_equal_1.dnsLowerCase)(this.fqdn);
            return this.advertise();
          });
        }
      }
      static txtBuffersFromRecord(txt) {
        const result = [];
        Object.entries(txt).forEach(([key, value]) => {
          const entry = key + "=" + value;
          result.push(Buffer.from(entry));
        });
        return result;
      }
      /**
       * @param networkUpdate
       * @private
       */
      handleNetworkInterfaceUpdate(networkUpdate) {
        (0, assert_1.default)(!this.destroyed, "Cannot update network of destroyed service!");
        if (this.serviceState !== "announced") {
          if (this.serviceState === "announcing") {
            this.rebuildServiceRecords();
            if (this.currentAnnouncer.hasSentLastAnnouncement()) {
              this.currentAnnouncer.awaitAnnouncement().then(() => {
                this.handleNetworkInterfaceUpdate(networkUpdate);
              });
            }
          }
          return;
        }
        this.rebuildServiceRecords();
        if (networkUpdate.added || networkUpdate.changes) {
          this.emit("republish", (error) => {
            if (error) {
              console.log("FATAL Error occurred trying to re-announce service " + this.fqdn + "! We can't recover from this!");
              console.log(error.stack);
              process.exit(1);
            }
          });
        }
      }
      /**
       * This method is called by the Prober when encountering a conflict on the network.
       * It advises the service to change its name, like incrementing a number appended to the name.
       * So "My Service" will become "My Service (2)", and "My Service (2)" would become "My Service (3)"
       * @private must only be called by the {@link Prober}
       */
      incrementName(nameCheckOnly) {
        if (this.serviceState !== "unannounced") {
          throw new Error("Service name can only be incremented when in state UNANNOUNCED!");
        }
        const oldName = this.name;
        const oldHostname = this.hostname;
        let nameBase;
        let nameNumber;
        let hostnameBase;
        let hostnameTLD;
        let hostnameNumber;
        const nameMatcher = this.name.match(numberedServiceNamePattern);
        if (nameMatcher) {
          nameBase = nameMatcher[1];
          nameNumber = parseInt(nameMatcher[2]);
          (0, assert_1.default)(nameNumber, `Failed to extract name number from ${this.name}. Resulted in ${nameNumber}`);
        } else {
          nameBase = this.name;
          nameNumber = 1;
        }
        const hostnameMatcher = this.hostname.match(numberedHostnamePattern);
        if (hostnameMatcher) {
          hostnameBase = hostnameMatcher[1];
          hostnameTLD = hostnameMatcher[3];
          hostnameNumber = parseInt(hostnameMatcher[2]);
          (0, assert_1.default)(hostnameNumber, `Failed to extract hostname number from ${this.hostname}. Resulted in ${hostnameNumber}`);
        } else {
          const lastDot = this.hostname.substring(0, this.hostname.length - 1).lastIndexOf(".");
          hostnameBase = this.hostname.slice(0, lastDot);
          hostnameTLD = this.hostname.slice(lastDot);
          hostnameNumber = 1;
        }
        if (!nameCheckOnly) {
          nameNumber++;
          hostnameNumber++;
        }
        const newNumber = Math.max(nameNumber, hostnameNumber);
        this.name = newNumber === 1 ? nameBase : `${nameBase} (${newNumber})`;
        this.hostname = newNumber === 1 ? `${hostnameBase}${hostnameTLD}` : `${hostnameBase}-(${newNumber})${hostnameTLD}`;
        this.loweredHostname = (0, dns_equal_1.dnsLowerCase)(this.hostname);
        this.fqdn = this.formatFQDN();
        this.loweredFqdn = (0, dns_equal_1.dnsLowerCase)(this.fqdn);
        if (this.name !== oldName || this.hostname !== oldHostname) {
          debug("[%s] Service changed name '%s' -> '%s', '%s' -> '%s'", this.name, oldName, this.name, oldHostname, this.hostname);
        }
        if (!nameCheckOnly) {
          this.rebuildServiceRecords();
        }
      }
      /**
       * @private called by the Prober once finished with probing to signal a (or more)
       *   name change(s) happened {@see incrementName}.
       */
      informAboutNameUpdates() {
        const nameCalled = this.emit("name-change", this.name);
        const hostnameCalled = this.emit("hostname-change", domainFormatter.removeTLD(this.hostname));
        if (!nameCalled && !hostnameCalled) {
          console.warn(`CIAO: [${this.name}] Service changed name but nobody was listening on the 'name-change' event!`);
        }
      }
      formatFQDN() {
        if (this.serviceState !== "unannounced") {
          throw new Error("Name can't be changed after service was already announced!");
        }
        const fqdn = domainFormatter.stringify({
          name: this.name,
          type: this.type,
          protocol: this.protocol,
          domain: this.serviceDomain
        });
        (0, assert_1.default)(fqdn.length <= 255, "A fully qualified domain name cannot be longer than 255 characters");
        return fqdn;
      }
      /**
       * @private called once the service data/state is updated and the records should be updated with the new data
       */
      rebuildServiceRecords() {
        (0, assert_1.default)(this.port, "port must be set before building records");
        debug("[%s] Rebuilding service records...", this.name);
        const aRecordMap = {};
        const aaaaRecordMap = {};
        const aaaaRoutableRecordMap = {};
        const aaaaUniqueLocalRecordMap = {};
        const reverseAddressMap = {};
        let subtypePTRs = void 0;
        for (const [name, networkInterface] of this.networkManager.getInterfaceMap()) {
          if (!this.advertisesOnInterface(name, true)) {
            continue;
          }
          let restrictedAddresses = this.restrictedAddresses ? this.restrictedAddresses.get(name) : void 0;
          if (restrictedAddresses && restrictedAddresses.length === 0) {
            restrictedAddresses = void 0;
          }
          if (networkInterface.ipv4 && (!restrictedAddresses || restrictedAddresses.includes(networkInterface.ipv4))) {
            aRecordMap[name] = new ARecord_1.ARecord(this.hostname, networkInterface.ipv4, true);
            reverseAddressMap[networkInterface.ipv4] = new PTRRecord_1.PTRRecord((0, domain_formatter_1.formatReverseAddressPTRName)(networkInterface.ipv4), this.hostname);
          }
          if (networkInterface.ipv6 && !this.disableIpv6 && (!restrictedAddresses || restrictedAddresses.includes(networkInterface.ipv6))) {
            aaaaRecordMap[name] = new AAAARecord_1.AAAARecord(this.hostname, networkInterface.ipv6, true);
            reverseAddressMap[networkInterface.ipv6] = new PTRRecord_1.PTRRecord((0, domain_formatter_1.formatReverseAddressPTRName)(networkInterface.ipv6), this.hostname);
          }
          if (networkInterface.globallyRoutableIpv6 && !this.disableIpv6 && (!restrictedAddresses || restrictedAddresses.includes(networkInterface.globallyRoutableIpv6))) {
            aaaaRoutableRecordMap[name] = new AAAARecord_1.AAAARecord(this.hostname, networkInterface.globallyRoutableIpv6, true);
            reverseAddressMap[networkInterface.globallyRoutableIpv6] = new PTRRecord_1.PTRRecord((0, domain_formatter_1.formatReverseAddressPTRName)(networkInterface.globallyRoutableIpv6), this.hostname);
          }
          if (networkInterface.uniqueLocalIpv6 && !this.disableIpv6 && (!restrictedAddresses || restrictedAddresses.includes(networkInterface.uniqueLocalIpv6))) {
            aaaaUniqueLocalRecordMap[name] = new AAAARecord_1.AAAARecord(this.hostname, networkInterface.uniqueLocalIpv6, true);
            reverseAddressMap[networkInterface.uniqueLocalIpv6] = new PTRRecord_1.PTRRecord((0, domain_formatter_1.formatReverseAddressPTRName)(networkInterface.uniqueLocalIpv6), this.hostname);
          }
        }
        if (this.subTypePTRs) {
          subtypePTRs = [];
          for (const ptr of this.subTypePTRs) {
            subtypePTRs.push(new PTRRecord_1.PTRRecord(ptr, this.fqdn));
          }
        }
        this.serviceRecords = {
          ptr: new PTRRecord_1.PTRRecord(this.typePTR, this.fqdn),
          subtypePTRs,
          // possibly undefined
          metaQueryPtr: new PTRRecord_1.PTRRecord(index_1.Responder.SERVICE_TYPE_ENUMERATION_NAME, this.typePTR),
          srv: new SRVRecord_1.SRVRecord(this.fqdn, this.hostname, this.port, true),
          txt: new TXTRecord_1.TXTRecord(this.fqdn, this.txt, true),
          serviceNSEC: new NSECRecord_1.NSECRecord(this.fqdn, this.fqdn, [
            16,
            33
            /* RType.SRV */
          ], 4500, true),
          // 4500 ttl of src and txt
          a: aRecordMap,
          aaaa: aaaaRecordMap,
          aaaaR: aaaaRoutableRecordMap,
          aaaaULA: aaaaUniqueLocalRecordMap,
          reverseAddressPTRs: reverseAddressMap,
          addressNSEC: new NSECRecord_1.NSECRecord(this.hostname, this.hostname, [
            1,
            28
            /* RType.AAAA */
          ], 120, true)
          // 120 TTL of A and AAAA records
        };
      }
      /**
       * Returns if the given service is advertising on the provided network interface.
       *
       * @param name - The desired interface name.
       * @param skipAddressCheck - If true it is not checked if the service actually has
       *   an address record for the given interface.
       * @private returns if the service should be advertised on the given service
       */
      advertisesOnInterface(name, skipAddressCheck) {
        var _a, _b, _c, _d;
        return !this.restrictedAddresses || this.restrictedAddresses.has(name) && (skipAddressCheck || // must have at least one address record on the given interface
        !!((_a = this.serviceRecords) === null || _a === void 0 ? void 0 : _a.a[name]) || !!((_b = this.serviceRecords) === null || _b === void 0 ? void 0 : _b.aaaa[name]) || !!((_c = this.serviceRecords) === null || _c === void 0 ? void 0 : _c.aaaaR[name]) || !!((_d = this.serviceRecords) === null || _d === void 0 ? void 0 : _d.aaaaULA[name]));
      }
      /**
       * @private used to get a copy of the main PTR record
       */
      ptrRecord() {
        return this.serviceRecords.ptr.clone();
      }
      /**
       * @private used to get a copy of the array of subtype PTR records
       */
      subtypePtrRecords() {
        return this.serviceRecords.subtypePTRs ? ResourceRecord_1.ResourceRecord.clone(this.serviceRecords.subtypePTRs) : [];
      }
      /**
       * @private used to get a copy of the meta-query PTR record
       */
      metaQueryPtrRecord() {
        return this.serviceRecords.metaQueryPtr.clone();
      }
      /**
       * @private used to get a copy of the SRV record
       */
      srvRecord() {
        return this.serviceRecords.srv.clone();
      }
      /**
       * @private used to get a copy of the TXT record
       */
      txtRecord() {
        return this.serviceRecords.txt.clone();
      }
      /**
       * @private used to get a copy of the A record
       */
      aRecord(name) {
        const record = this.serviceRecords.a[name];
        return record ? record.clone() : void 0;
      }
      /**
       * @private used to get a copy of the AAAA record for the link-local ipv6 address
       */
      aaaaRecord(name) {
        const record = this.serviceRecords.aaaa[name];
        return record ? record.clone() : void 0;
      }
      /**
       * @private used to get a copy of the AAAA record for the routable ipv6 address
       */
      aaaaRoutableRecord(name) {
        const record = this.serviceRecords.aaaaR[name];
        return record ? record.clone() : void 0;
      }
      /**
       * @private used to get a copy of the AAAA for the unique local ipv6 address
       */
      aaaaUniqueLocalRecord(name) {
        const record = this.serviceRecords.aaaaULA[name];
        return record ? record.clone() : void 0;
      }
      /**
       * @private used to get a copy of the A and AAAA records
       */
      allAddressRecords() {
        const records = [];
        Object.values(this.serviceRecords.a).forEach((record) => {
          records.push(record.clone());
        });
        Object.values(this.serviceRecords.aaaa).forEach((record) => {
          records.push(record.clone());
        });
        Object.values(this.serviceRecords.aaaaR).forEach((record) => {
          records.push(record.clone());
        });
        Object.values(this.serviceRecords.aaaaULA).forEach((record) => {
          records.push(record.clone());
        });
        return records;
      }
      /**
       * @private used to get a copy of the address NSEC record
       */
      addressNSECRecord() {
        return this.serviceRecords.addressNSEC.clone();
      }
      /**
       * @private user to get a copy of the service NSEC record
       */
      serviceNSECRecord(shortenTTL = false) {
        const record = this.serviceRecords.serviceNSEC.clone();
        if (shortenTTL) {
          record.ttl = 120;
        }
        return record;
      }
      /**
       * @param address - The IP address to check.
       * @private used to check if given address is exposed by this service
       */
      hasAddress(address) {
        return !!this.serviceRecords.reverseAddressPTRs[address];
      }
    };
    exports2.CiaoService = CiaoService;
  }
});

// node_modules/@homebridge/ciao/lib/coder/Question.js
var require_Question = __commonJS({
  "node_modules/@homebridge/ciao/lib/coder/Question.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: true });
    exports2.Question = void 0;
    var dns_equal_1 = require_dns_equal();
    var Question = class _Question {
      constructor(name, type, unicastResponseFlag = false, clazz = 1) {
        this.unicastResponseFlag = false;
        if (!name.endsWith(".")) {
          name += ".";
        }
        this.name = name;
        this.type = type;
        this.class = clazz;
        this.unicastResponseFlag = unicastResponseFlag;
      }
      getLowerCasedName() {
        return this.lowerCasedName || (this.lowerCasedName = (0, dns_equal_1.dnsLowerCase)(this.name));
      }
      getEncodingLength(coder) {
        return coder.getNameLength(this.name) + 4;
      }
      encode(coder, buffer, offset) {
        const oldOffset = offset;
        const nameLength = coder.encodeName(this.name, offset);
        offset += nameLength;
        buffer.writeUInt16BE(this.type, offset);
        offset += 2;
        let qClass = this.class;
        if (this.unicastResponseFlag) {
          qClass |= _Question.QU_MASK;
        }
        buffer.writeUInt16BE(qClass, offset);
        offset += 2;
        return offset - oldOffset;
      }
      clone() {
        return new _Question(this.name, this.type, this.unicastResponseFlag, this.class);
      }
      asString() {
        return `Q ${this.name} ${this.type} ${this.class}`;
      }
      static decode(context, coder, buffer, offset) {
        const oldOffset = offset;
        const decodedName = coder.decodeName(offset);
        offset += decodedName.readBytes;
        const type = buffer.readUInt16BE(offset);
        offset += 2;
        const qClass = buffer.readUInt16BE(offset);
        offset += 2;
        const clazz = qClass & this.NOT_QU_MASK;
        const quFlag = !!(qClass & this.QU_MASK);
        const question = new _Question(decodedName.data, type, quFlag, clazz);
        return {
          data: question,
          readBytes: offset - oldOffset
        };
      }
    };
    exports2.Question = Question;
    Question.QU_MASK = 32768;
    Question.NOT_QU_MASK = 32767;
  }
});

// node_modules/@homebridge/ciao/lib/coder/DNSPacket.js
var require_DNSPacket = __commonJS({
  "node_modules/@homebridge/ciao/lib/coder/DNSPacket.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: true });
    exports2.DNSPacket = exports2.PacketType = exports2.QClass = exports2.RClass = exports2.QType = exports2.RType = exports2.RCode = exports2.OpCode = void 0;
    var tslib_1 = (init_tslib_es6(), __toCommonJS(tslib_es6_exports));
    var assert_1 = tslib_1.__importDefault(require("assert"));
    var fast_deep_equal_1 = tslib_1.__importDefault(require_fast_deep_equal());
    var dns_string_utils_1 = require_dns_string_utils();
    var DNSLabelCoder_1 = require_DNSLabelCoder();
    var Question_1 = require_Question();
    require_records();
    var ResourceRecord_1 = require_ResourceRecord();
    var OpCode;
    (function(OpCode2) {
      OpCode2[OpCode2["QUERY"] = 0] = "QUERY";
    })(OpCode || (exports2.OpCode = OpCode = {}));
    var RCode;
    (function(RCode2) {
      RCode2[RCode2["NoError"] = 0] = "NoError";
    })(RCode || (exports2.RCode = RCode = {}));
    var RType;
    (function(RType2) {
      RType2[RType2["A"] = 1] = "A";
      RType2[RType2["CNAME"] = 5] = "CNAME";
      RType2[RType2["PTR"] = 12] = "PTR";
      RType2[RType2["TXT"] = 16] = "TXT";
      RType2[RType2["AAAA"] = 28] = "AAAA";
      RType2[RType2["SRV"] = 33] = "SRV";
      RType2[RType2["OPT"] = 41] = "OPT";
      RType2[RType2["NSEC"] = 47] = "NSEC";
    })(RType || (exports2.RType = RType = {}));
    var QType;
    (function(QType2) {
      QType2[QType2["A"] = 1] = "A";
      QType2[QType2["CNAME"] = 5] = "CNAME";
      QType2[QType2["PTR"] = 12] = "PTR";
      QType2[QType2["TXT"] = 16] = "TXT";
      QType2[QType2["AAAA"] = 28] = "AAAA";
      QType2[QType2["SRV"] = 33] = "SRV";
      QType2[QType2["NSEC"] = 47] = "NSEC";
      QType2[QType2["ANY"] = 255] = "ANY";
    })(QType || (exports2.QType = QType = {}));
    var RClass;
    (function(RClass2) {
      RClass2[RClass2["IN"] = 1] = "IN";
    })(RClass || (exports2.RClass = RClass = {}));
    var QClass;
    (function(QClass2) {
      QClass2[QClass2["IN"] = 1] = "IN";
      QClass2[QClass2["ANY"] = 255] = "ANY";
    })(QClass || (exports2.QClass = QClass = {}));
    var PacketType;
    (function(PacketType2) {
      PacketType2[PacketType2["QUERY"] = 0] = "QUERY";
      PacketType2[PacketType2["RESPONSE"] = 1] = "RESPONSE";
    })(PacketType || (exports2.PacketType = PacketType = {}));
    function isQuery(query) {
      return "answers" in query;
    }
    function isProbeQuery(query) {
      return "authorities" in query;
    }
    var DNSPacket = class _DNSPacket {
      constructor(definition) {
        this.questions = /* @__PURE__ */ new Map();
        this.answers = /* @__PURE__ */ new Map();
        this.authorities = /* @__PURE__ */ new Map();
        this.additionals = /* @__PURE__ */ new Map();
        this.estimatedEncodingLength = 0;
        this.lastCalculatedLength = 0;
        this.lengthDirty = true;
        this.id = definition.id || 0;
        this.legacyUnicastEncoding = definition.legacyUnicast || false;
        this.type = definition.type;
        this.opcode = definition.opcode || 0;
        this.flags = definition.flags || {};
        this.rcode = definition.rCode || 0;
        if (this.type === 1) {
          this.flags.authoritativeAnswer = true;
        }
        if (definition.questions) {
          this.addQuestions(...definition.questions);
        }
        if (definition.answers) {
          this.addAnswers(...definition.answers);
        }
        if (definition.authorities) {
          this.addAuthorities(...definition.authorities);
        }
        if (definition.additionals) {
          this.addAdditionals(...definition.additionals);
        }
      }
      static createDNSQueryPacket(definition, udpPayloadSize = this.UDP_PAYLOAD_SIZE_IPV4) {
        const packets = this.createDNSQueryPackets(definition, udpPayloadSize);
        (0, assert_1.default)(packets.length === 1, "Cannot user short method createDNSQueryPacket when query packets are more than one: is " + packets.length);
        return packets[0];
      }
      static createDNSQueryPackets(definition, udpPayloadSize = this.UDP_PAYLOAD_SIZE_IPV4) {
        const packets = [];
        const packet = new _DNSPacket({
          type: 0,
          questions: definition.questions,
          additionals: isQuery(definition) ? definition.additionals : void 0
          // OPT record is included in additionals section
        });
        packets.push(packet);
        if (packet.getEstimatedEncodingLength() > udpPayloadSize) {
          const compressedLength = packet.getEncodingLength();
          if (compressedLength > udpPayloadSize) {
            assert_1.default.fail("Cannot send query where already the query section is exceeding the udpPayloadSize (" + compressedLength + ">" + udpPayloadSize + ")!");
          }
        }
        if (isQuery(definition) && definition.answers) {
          let currentPacket = packet;
          let i = 0;
          const answers = definition.answers.concat([]);
          answers.sort((a, b) => {
            return a.getEncodingLength(DNSLabelCoder_1.NonCompressionLabelCoder.INSTANCE) - b.getEncodingLength(DNSLabelCoder_1.NonCompressionLabelCoder.INSTANCE);
          });
          while (i < answers.length) {
            for (; i < answers.length; i++) {
              const answer = answers[i];
              const estimatedSize = answer.getEncodingLength(DNSLabelCoder_1.NonCompressionLabelCoder.INSTANCE);
              if (currentPacket.getEstimatedEncodingLength() + estimatedSize <= udpPayloadSize) {
                currentPacket.addAnswers(answer);
              } else if (currentPacket.getEncodingLength() + estimatedSize <= udpPayloadSize) {
                currentPacket.addAnswers(answer);
              } else if (currentPacket.questions.size === 0 && currentPacket.answers.size === 0) {
                currentPacket.addAnswers(answer);
                i++;
                break;
              } else {
                break;
              }
            }
            if (i < answers.length) {
              currentPacket.flags.truncation = true;
              currentPacket = new _DNSPacket({
                type: 0
                /* PacketType.QUERY */
              });
              packets.push(currentPacket);
            }
          }
        } else if (isProbeQuery(definition) && definition.authorities) {
          packet.addAuthorities(...definition.authorities);
          const compressedLength = packet.getEncodingLength();
          if (compressedLength > udpPayloadSize) {
            assert_1.default.fail(`Probe query packet exceeds the mtu size (${compressedLength}>${udpPayloadSize}). Can't split probe queries at the moment!`);
          }
        }
        return packets;
      }
      static createDNSResponsePacketsFromRRSet(definition, udpPayloadSize = this.UDP_PAYLOAD_SIZE_IPV4) {
        const packet = new _DNSPacket({
          id: definition.id,
          legacyUnicast: definition.legacyUnicast,
          type: 1,
          flags: { authoritativeAnswer: true },
          // RFC 6763 18.4 AA is always set for responses in mdns
          // possible questions sent back to an unicast querier (unicast dns contain only one question, so no size problem here)
          questions: definition.questions,
          answers: definition.answers,
          additionals: definition.additionals
        });
        if (packet.getEncodingLength() > udpPayloadSize) {
          assert_1.default.fail("Couldn't construct a dns response packet from a rr set which fits in an udp payload sized packet!");
        }
        return packet;
      }
      canBeCombinedWith(packet, udpPayloadSize = _DNSPacket.UDP_PAYLOAD_SIZE_IPV4) {
        return this.id === packet.id && this.type === packet.type && this.opcode === packet.opcode && (0, fast_deep_equal_1.default)(this.flags, packet.flags) && this.rcode === packet.rcode && this.getEncodingLength() + packet.getEncodingLength() <= udpPayloadSize;
      }
      combineWith(packet) {
        this.setLegacyUnicastEncoding(this.legacyUnicastEncoding || packet.legacyUnicastEncoding);
        this.addRecords(this.questions, packet.questions.values());
        this.addRecords(this.answers, packet.answers.values(), this.additionals);
        this.addRecords(this.authorities, packet.authorities.values());
        this.addRecords(this.additionals, packet.additionals.values());
      }
      addQuestions(...questions) {
        return this.addRecords(this.questions, questions);
      }
      addAnswers(...answers) {
        return this.addRecords(this.answers, answers, this.additionals);
      }
      addAuthorities(...authorities) {
        return this.addRecords(this.authorities, authorities);
      }
      addAdditionals(...additionals) {
        return this.addRecords(this.additionals, additionals);
      }
      addRecords(recordList, added, removeFromWhenAdded) {
        let addedAny = false;
        for (const record of added) {
          if (recordList.has(record.asString())) {
            continue;
          }
          if (this.estimatedEncodingLength) {
            this.estimatedEncodingLength += record.getEncodingLength(DNSLabelCoder_1.NonCompressionLabelCoder.INSTANCE);
          }
          recordList.set(record.asString(), record);
          addedAny = true;
          this.lengthDirty = true;
          if (removeFromWhenAdded) {
            removeFromWhenAdded.delete(record.asString());
          }
        }
        return addedAny;
      }
      setLegacyUnicastEncoding(legacyUnicastEncoding) {
        if (this.legacyUnicastEncoding !== legacyUnicastEncoding) {
          this.lengthDirty = true;
        }
        this.legacyUnicastEncoding = legacyUnicastEncoding;
      }
      legacyUnicastEncodingEnabled() {
        return this.legacyUnicastEncoding;
      }
      getEstimatedEncodingLength() {
        if (this.estimatedEncodingLength) {
          return this.estimatedEncodingLength;
        }
        const labelCoder = DNSLabelCoder_1.NonCompressionLabelCoder.INSTANCE;
        let length = _DNSPacket.DNS_PACKET_HEADER_SIZE;
        for (const record of this.questions.values()) {
          length += record.getEncodingLength(labelCoder);
        }
        for (const record of this.answers.values()) {
          length += record.getEncodingLength(labelCoder);
        }
        for (const record of this.authorities.values()) {
          length += record.getEncodingLength(labelCoder);
        }
        for (const record of this.additionals.values()) {
          length += record.getEncodingLength(labelCoder);
        }
        this.estimatedEncodingLength = length;
        return length;
      }
      getEncodingLength(coder) {
        if (!this.lengthDirty) {
          return this.lastCalculatedLength;
        }
        const labelCoder = coder || new DNSLabelCoder_1.DNSLabelCoder(this.legacyUnicastEncoding);
        let length = _DNSPacket.DNS_PACKET_HEADER_SIZE;
        for (const record of this.questions.values()) {
          length += record.getEncodingLength(labelCoder);
        }
        for (const record of this.answers.values()) {
          length += record.getEncodingLength(labelCoder);
        }
        for (const record of this.authorities.values()) {
          length += record.getEncodingLength(labelCoder);
        }
        for (const record of this.additionals.values()) {
          length += record.getEncodingLength(labelCoder);
        }
        this.lengthDirty = false;
        this.lastCalculatedLength = length;
        this.estimatedEncodingLength = length;
        return length;
      }
      encode() {
        const labelCoder = new DNSLabelCoder_1.DNSLabelCoder(this.legacyUnicastEncoding);
        const length = this.getEncodingLength(labelCoder);
        const buffer = Buffer.allocUnsafe(length);
        labelCoder.initBuf(buffer);
        let offset = 0;
        buffer.writeUInt16BE(this.id, offset);
        offset += 2;
        let flags = this.type << 15 | this.opcode << 11 | this.rcode;
        if (this.flags.authoritativeAnswer) {
          flags |= _DNSPacket.AUTHORITATIVE_ANSWER_MASK;
        }
        if (this.flags.truncation) {
          flags |= _DNSPacket.TRUNCATION_MASK;
        }
        if (this.flags.recursionDesired) {
          flags |= _DNSPacket.RECURSION_DESIRED_MASK;
        }
        if (this.flags.recursionAvailable) {
          flags |= _DNSPacket.RECURSION_AVAILABLE_MASK;
        }
        if (this.flags.zero) {
          flags |= _DNSPacket.ZERO_HEADER_MASK;
        }
        if (this.flags.authenticData) {
          flags |= _DNSPacket.AUTHENTIC_DATA_MASK;
        }
        if (this.flags.checkingDisabled) {
          flags |= _DNSPacket.CHECKING_DISABLED_MASK;
        }
        buffer.writeUInt16BE(flags, offset);
        offset += 2;
        buffer.writeUInt16BE(this.questions.size, offset);
        offset += 2;
        buffer.writeUInt16BE(this.answers.size, offset);
        offset += 2;
        buffer.writeUInt16BE(this.authorities.size, offset);
        offset += 2;
        buffer.writeUInt16BE(this.additionals.size, offset);
        offset += 2;
        for (const question of this.questions.values()) {
          const length2 = question.encode(labelCoder, buffer, offset);
          offset += length2;
        }
        for (const record of this.answers.values()) {
          const length2 = record.encode(labelCoder, buffer, offset);
          offset += length2;
        }
        for (const record of this.authorities.values()) {
          const length2 = record.encode(labelCoder, buffer, offset);
          offset += length2;
        }
        for (const record of this.additionals.values()) {
          const length2 = record.encode(labelCoder, buffer, offset);
          offset += length2;
        }
        (0, assert_1.default)(offset === buffer.length, "Bytes written didn't match the buffer size!");
        return buffer;
      }
      static decode(context, buffer, offset = 0) {
        const labelCoder = new DNSLabelCoder_1.DNSLabelCoder();
        labelCoder.initBuf(buffer);
        const id = buffer.readUInt16BE(offset);
        offset += 2;
        const flags = buffer.readUInt16BE(offset);
        offset += 2;
        const questionLength = buffer.readUInt16BE(offset);
        offset += 2;
        const answerLength = buffer.readUInt16BE(offset);
        offset += 2;
        const authoritiesLength = buffer.readUInt16BE(offset);
        offset += 2;
        const additionalsLength = buffer.readUInt16BE(offset);
        offset += 2;
        const questions = [];
        const answers = [];
        const authorities = [];
        const additionals = [];
        offset += _DNSPacket.decodeList(context, labelCoder, buffer, offset, questionLength, Question_1.Question.decode.bind(Question_1.Question), questions);
        offset += _DNSPacket.decodeList(context, labelCoder, buffer, offset, answerLength, ResourceRecord_1.ResourceRecord.decode.bind(ResourceRecord_1.ResourceRecord), answers);
        offset += _DNSPacket.decodeList(context, labelCoder, buffer, offset, authoritiesLength, ResourceRecord_1.ResourceRecord.decode.bind(ResourceRecord_1.ResourceRecord), authorities);
        offset += _DNSPacket.decodeList(context, labelCoder, buffer, offset, additionalsLength, ResourceRecord_1.ResourceRecord.decode.bind(ResourceRecord_1.ResourceRecord), additionals);
        (0, assert_1.default)(offset === buffer.length, "Didn't read the full buffer (offset=" + offset + ", length=" + buffer.length + ")");
        const qr = flags >> 15;
        const opcode = flags >> 11 & 15;
        const rCode = flags & 15;
        const packetFlags = {};
        if (flags & this.AUTHORITATIVE_ANSWER_MASK) {
          packetFlags.authoritativeAnswer = true;
        }
        if (flags & this.TRUNCATION_MASK) {
          packetFlags.truncation = true;
        }
        if (flags & this.RECURSION_DESIRED_MASK) {
          packetFlags.recursionDesired = true;
        }
        if (flags & this.RECURSION_AVAILABLE_MASK) {
          packetFlags.recursionAvailable = true;
        }
        if (flags & this.ZERO_HEADER_MASK) {
          packetFlags.zero = true;
        }
        if (flags & this.AUTHENTIC_DATA_MASK) {
          packetFlags.authenticData = true;
        }
        if (flags & this.CHECKING_DISABLED_MASK) {
          packetFlags.checkingDisabled = true;
        }
        return new _DNSPacket({
          id,
          type: qr,
          opcode,
          rCode,
          flags: packetFlags,
          questions,
          answers,
          authorities,
          additionals
        });
      }
      static decodeList(context, coder, buffer, offset, length, decoder, destination) {
        const oldOffset = offset;
        for (let i = 0; i < length; i++) {
          const decoded = decoder(context, coder, buffer, offset);
          offset += decoded.readBytes;
          if (decoded.data) {
            destination.push(decoded.data);
          }
        }
        return offset - oldOffset;
      }
      asLoggingString(udpPayloadSize) {
        let answerString = "";
        let additionalsString = "";
        for (const record of this.answers.values()) {
          if (answerString) {
            answerString += ",";
          }
          answerString += (0, dns_string_utils_1.dnsTypeToString)(record.type);
        }
        for (const record of this.additionals.values()) {
          if (additionalsString) {
            additionalsString += ",";
          }
          additionalsString += (0, dns_string_utils_1.dnsTypeToString)(record.type);
        }
        const optionsStrings = [];
        if (this.legacyUnicastEncodingEnabled()) {
          optionsStrings.push("U");
        }
        if (udpPayloadSize) {
          optionsStrings.push("UPS: " + udpPayloadSize);
        }
        const optionsString = optionsStrings.length !== 0 ? ` (${optionsStrings})` : "";
        return `[${answerString}] answers and [${additionalsString}] additionals with size ${this.getEncodingLength()}B${optionsString}`;
      }
    };
    exports2.DNSPacket = DNSPacket;
    DNSPacket.UDP_PAYLOAD_SIZE_IPV4 = process.env.CIAO_UPS ? parseInt(process.env.CIAO_UPS) : 1440;
    DNSPacket.UDP_PAYLOAD_SIZE_IPV6 = process.env.CIAO_UPS ? parseInt(process.env.CIAO_UPS) : 1440;
    DNSPacket.AUTHORITATIVE_ANSWER_MASK = 1024;
    DNSPacket.TRUNCATION_MASK = 512;
    DNSPacket.RECURSION_DESIRED_MASK = 256;
    DNSPacket.RECURSION_AVAILABLE_MASK = 128;
    DNSPacket.ZERO_HEADER_MASK = 64;
    DNSPacket.AUTHENTIC_DATA_MASK = 32;
    DNSPacket.CHECKING_DISABLED_MASK = 16;
    DNSPacket.DNS_PACKET_HEADER_SIZE = 12;
  }
});

// node_modules/@homebridge/ciao/lib/util/errors.js
var require_errors = __commonJS({
  "node_modules/@homebridge/ciao/lib/util/errors.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: true });
    exports2.InterfaceNotFoundError = exports2.ERR_INTERFACE_NOT_FOUND = void 0;
    exports2.ERR_INTERFACE_NOT_FOUND = "ERR_INTERFACE_NOT_FOUND";
    var InterfaceNotFoundError = class extends Error {
      constructor(message) {
        super(message);
        this.name = "ERR_INTERFACE_NOT_FOUND";
      }
    };
    exports2.InterfaceNotFoundError = InterfaceNotFoundError;
  }
});

// node_modules/@homebridge/ciao/lib/util/promise-utils.js
var require_promise_utils = __commonJS({
  "node_modules/@homebridge/ciao/lib/util/promise-utils.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: true });
    exports2.PromiseTimeout = PromiseTimeout;
    function PromiseTimeout(timeout) {
      return new Promise((resolve) => {
        setTimeout(() => resolve(), timeout);
      });
    }
  }
});

// node_modules/@homebridge/ciao/lib/MDNSServer.js
var require_MDNSServer = __commonJS({
  "node_modules/@homebridge/ciao/lib/MDNSServer.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: true });
    exports2.MDNSServer = void 0;
    exports2.SendResultFailedRatio = SendResultFailedRatio;
    exports2.SendResultFormatError = SendResultFormatError;
    var tslib_1 = (init_tslib_es6(), __toCommonJS(tslib_es6_exports));
    var assert_1 = tslib_1.__importDefault(require("assert"));
    var crypto_1 = require("crypto");
    var debug_1 = tslib_1.__importDefault(require_src());
    var dgram_1 = tslib_1.__importDefault(require("dgram"));
    var DNSPacket_1 = require_DNSPacket();
    var NetworkManager_1 = require_NetworkManager();
    var domain_formatter_1 = require_domain_formatter();
    var errors_1 = require_errors();
    var promise_utils_1 = require_promise_utils();
    var debug = (0, debug_1.default)("ciao:MDNSServer");
    function SendResultFailedRatio(results) {
      if (results.length === 0) {
        return 0;
      }
      let failedCount = 0;
      for (const result of results) {
        if (result.status !== "fulfilled") {
          failedCount++;
        }
      }
      return failedCount / results.length;
    }
    function SendResultFormatError(results, prefix, includeStack = false) {
      let failedCount = 0;
      for (const result of results) {
        if (result.status !== "fulfilled") {
          failedCount++;
        }
      }
      if (!prefix) {
        prefix = "Failed to send packets";
      }
      if (failedCount < results.length) {
        prefix += ` (${failedCount}/${results.length}):`;
      } else {
        prefix += ":";
      }
      if (includeStack) {
        let string = "=============================\n" + prefix;
        for (const result of results) {
          if (result.status === "rejected") {
            string += "\n--------------------\nFailed to send packet on interface " + result.interface + ": " + result.reason.stack;
          } else if (result.status === "timeout") {
            string += "\n--------------------\nSending packet on interface " + result.interface + " timed out!";
          }
        }
        string += "\n=============================";
        return string;
      } else {
        let string = prefix;
        for (const result of results) {
          if (result.status === "rejected") {
            string += "\n- Failed to send packet on interface " + result.interface + ": " + result.reason.message;
          } else if (result.status === "timeout") {
            string += "\n- Sending packet on interface " + result.interface + " timed out!";
          }
        }
        return string;
      }
    }
    var MDNSServer = class _MDNSServer {
      constructor(handler, options) {
        this.sockets = /* @__PURE__ */ new Map();
        this.sentPackets = /* @__PURE__ */ new Map();
        this.suppressUnicastResponseFlag = false;
        this.bound = false;
        this.closed = false;
        this.advertiseFamilies = [];
        (0, assert_1.default)(handler, "handler cannot be undefined");
        this.handler = handler;
        this.networkManager = new NetworkManager_1.NetworkManager({
          interface: options && options.interface,
          excludeIpv6: options && options.disableIpv6,
          excludeIpv6Only: options && options.excludeIpv6Only
        });
        if (!(options && options.advertiseIpv4 === false)) {
          this.advertiseFamilies.push(
            "IPv4"
            /* IPFamily.IPv4 */
          );
        }
        if (options && options.advertiseIpv6) {
          this.advertiseFamilies.push(
            "IPv6"
            /* IPFamily.IPv6 */
          );
        }
        this.networkManager.on("network-update", this.handleUpdatedNetworkInterfaces.bind(this));
      }
      getNetworkManager() {
        return this.networkManager;
      }
      getBoundInterfaceNames() {
        return this.sockets.keys();
      }
      async bind() {
        if (this.closed) {
          throw new Error("Cannot rebind closed server!");
        }
        this.suppressUnicastResponseFlag = true;
        await this.networkManager.waitForInit();
        const promises = [];
        for (const [name, networkInterface] of this.networkManager.getInterfaceMap()) {
          this.advertiseFamilies.forEach((family) => {
            const socket = this.createDgramSocket(name, true, family === "IPv6" ? "udp6" : "udp4");
            const promise = this.bindSocket(socket, networkInterface, family).catch((reason) => {
              console.log("Could not bind detected network interface: " + reason.stack);
            });
            promises.push(promise);
          });
        }
        return Promise.all(promises).then(() => {
          this.bound = true;
        });
      }
      shutdown() {
        this.networkManager.shutdown();
        for (const socket of this.sockets.values()) {
          socket.close();
        }
        if (this.sentPacketsCleanupTimer !== void 0) {
          clearTimeout(this.sentPacketsCleanupTimer);
          this.sentPacketsCleanupTimer = void 0;
        }
        this.bound = false;
        this.closed = true;
        this.sockets.clear();
        this.sentPackets.clear();
      }
      sendQueryBroadcast(query, service) {
        const packets = DNSPacket_1.DNSPacket.createDNSQueryPackets(query);
        if (packets.length > 1) {
          debug("Query broadcast is split into %d packets!", packets.length);
        }
        const promises = [];
        for (const packet of packets) {
          promises.push(this.sendOnAllNetworksForService(packet, service));
        }
        return Promise.all(promises).then((values) => {
          const results = [];
          for (const value of values) {
            results.push(...value);
          }
          return results;
        });
      }
      sendResponseBroadcast(response, service) {
        const packet = DNSPacket_1.DNSPacket.createDNSResponsePacketsFromRRSet(response);
        return this.sendOnAllNetworksForService(packet, service);
      }
      sendResponse(response, endpointOrInterface, callback) {
        if (this.closed) {
          if (callback) {
            callback();
          }
          return;
        }
        this.send(response, endpointOrInterface).then((result) => {
          if (result.status === "rejected") {
            if (callback) {
              callback(new Error("Encountered socket error on " + result.interface + ": " + result.reason.message));
            } else {
              _MDNSServer.logSocketError(result.interface, result.reason);
            }
          } else if (callback) {
            callback();
          }
        });
      }
      sendOnAllNetworksForService(packet, service) {
        if (this.closed) {
          return Promise.resolve([]);
        }
        this.checkUnicastResponseFlag(packet);
        const message = packet.encode();
        this.assertBeforeSend(
          message,
          "IPv4"
          /* IPFamily.IPv4 */
        );
        const promises = [];
        for (const [name, socket] of this.sockets) {
          if (!service.advertisesOnInterface(name)) {
            continue;
          }
          const isIPv6 = name.endsWith("/6");
          const promise = new Promise((resolve) => {
            socket.send(message, _MDNSServer.MDNS_PORT, isIPv6 ? _MDNSServer.MULTICAST_IPV6 : _MDNSServer.MULTICAST_IPV4, (error) => {
              if (error) {
                if (!_MDNSServer.isSilencedSocketError(error)) {
                  resolve({
                    status: "rejected",
                    interface: name,
                    reason: error
                  });
                  return;
                }
              } else {
                this.maintainSentPacketsInterface(name, message);
              }
              resolve({
                status: "fulfilled",
                interface: name
              });
            });
          });
          promises.push(Promise.race([
            promise,
            (0, promise_utils_1.PromiseTimeout)(_MDNSServer.SEND_TIMEOUT).then(() => ({
              status: "timeout",
              interface: name
            }))
          ]));
        }
        return Promise.all(promises);
      }
      send(packet, endpointOrInterface) {
        if (this.closed) {
          const name2 = typeof endpointOrInterface === "string" ? endpointOrInterface : endpointOrInterface.interface;
          return Promise.resolve({ status: "rejected", interface: name2, reason: new Error("Server is closed") });
        }
        this.checkUnicastResponseFlag(packet);
        const message = packet.encode();
        let address;
        let port;
        let name;
        let isIPv6;
        if (typeof endpointOrInterface === "string") {
          isIPv6 = endpointOrInterface.endsWith("/6");
          address = isIPv6 ? _MDNSServer.MULTICAST_IPV6 : _MDNSServer.MULTICAST_IPV4;
          port = _MDNSServer.MDNS_PORT;
          name = endpointOrInterface;
        } else {
          isIPv6 = endpointOrInterface.interface.endsWith("/6");
          address = endpointOrInterface.address;
          port = endpointOrInterface.port;
          name = endpointOrInterface.interface;
        }
        this.assertBeforeSend(
          message,
          isIPv6 ? "IPv6" : "IPv4"
          /* IPFamily.IPv4 */
        );
        const socket = this.sockets.get(name);
        if (!socket) {
          throw new errors_1.InterfaceNotFoundError(`Could not find socket for given network interface '${name}'`);
        }
        return new Promise((resolve) => {
          socket.send(message, port, address, (error) => {
            if (error) {
              if (!_MDNSServer.isSilencedSocketError(error)) {
                resolve({
                  status: "rejected",
                  interface: name,
                  reason: error
                });
                return;
              }
            } else {
              this.maintainSentPacketsInterface(name, message);
            }
            resolve({
              status: "fulfilled",
              interface: name
            });
          });
        });
      }
      checkUnicastResponseFlag(packet) {
        if (this.suppressUnicastResponseFlag && packet.type === 0) {
          packet.questions.forEach((record) => record.unicastResponseFlag = false);
        }
      }
      assertBeforeSend(message, family) {
        (0, assert_1.default)(this.bound, "Cannot send packets before server is not bound!");
        const ipHeaderSize = family === "IPv4" ? _MDNSServer.DEFAULT_IP4_HEADER : _MDNSServer.DEFAULT_IP6_HEADER;
        (0, assert_1.default)(ipHeaderSize + _MDNSServer.UDP_HEADER + message.length <= 9e3, "DNS cannot exceed the size of 9000 bytes even with IP Fragmentation!");
      }
      maintainSentPacketsInterface(name, packet) {
        const hash = _MDNSServer.hashPacket(packet);
        let packets = this.sentPackets.get(name);
        if (!packets) {
          packets = /* @__PURE__ */ new Map();
          this.sentPackets.set(name, packets);
        }
        const timestamps = packets.get(hash);
        if (timestamps) {
          timestamps.push(Date.now());
        } else {
          packets.set(hash, [Date.now()]);
        }
        this.scheduleSentPacketsCleanup();
      }
      checkIfPacketWasPreviouslySentFromUs(name, packet) {
        const packets = this.sentPackets.get(name);
        if (!packets) {
          return false;
        }
        const hash = _MDNSServer.hashPacket(packet);
        const timestamps = packets.get(hash);
        if (timestamps && timestamps.length > 0) {
          timestamps.shift();
          if (timestamps.length === 0) {
            packets.delete(hash);
          }
          return true;
        }
        return false;
      }
      /**
       * Schedules a one-shot cleanup pass that prunes {@link sentPackets} entries older than
       * {@link SENT_PACKETS_TTL}. Reschedules itself while entries remain. Does nothing if a
       * pass is already scheduled or the server is closed.
       *
       * Opportunistic pruning on receive would not suffice: on setups where some packets
       * never loop back (RFC 6762 doesn't guarantee loopback delivery over UDP), the map
       * would otherwise grow without bound on quiet or outbound-heavy interfaces.
       */
      scheduleSentPacketsCleanup() {
        var _a, _b;
        if (this.sentPacketsCleanupTimer !== void 0 || this.closed) {
          return;
        }
        this.sentPacketsCleanupTimer = setTimeout(() => {
          this.sentPacketsCleanupTimer = void 0;
          const cutoff = Date.now() - _MDNSServer.SENT_PACKETS_TTL;
          let remaining = 0;
          for (const packets of this.sentPackets.values()) {
            for (const [hash, timestamps] of packets) {
              while (timestamps.length > 0 && timestamps[0] <= cutoff) {
                timestamps.shift();
              }
              if (timestamps.length === 0) {
                packets.delete(hash);
              } else {
                remaining += timestamps.length;
              }
            }
          }
          if (remaining > 0) {
            this.scheduleSentPacketsCleanup();
          }
        }, _MDNSServer.SENT_PACKETS_TTL);
        (_b = (_a = this.sentPacketsCleanupTimer).unref) === null || _b === void 0 ? void 0 : _b.call(_a);
      }
      static hashPacket(packet) {
        return (0, crypto_1.createHash)("md5").update(packet).digest("base64");
      }
      createDgramSocket(name, reuseAddr = false, type = "udp4") {
        const socket = dgram_1.default.createSocket({
          type,
          reuseAddr
        });
        socket.on("message", (data, rinfo) => this.handleMessage(
          name,
          data,
          rinfo,
          type === "udp6" ? "IPv6" : "IPv4"
          /* IPFamily.IPv4 */
        ));
        socket.on("error", (error) => {
          if (!_MDNSServer.isSilencedSocketError(error)) {
            _MDNSServer.logSocketError(name, error);
          }
        });
        return socket;
      }
      bindSocket(socket, networkInterface, family) {
        return new Promise((resolve, reject) => {
          const errorHandler = (error) => reject(new Error("Failed to bind on interface " + networkInterface.name + ": " + error.message));
          const isIPv6 = family === "IPv6";
          socket.once("error", errorHandler);
          socket.on("close", () => {
            this.sockets.delete(networkInterface.name + (isIPv6 ? "/6" : ""));
          });
          socket.bind(_MDNSServer.MDNS_PORT, () => {
            socket.setRecvBufferSize(800 * 1024);
            socket.removeListener("error", errorHandler);
            const multicastAddress = isIPv6 ? _MDNSServer.MULTICAST_IPV6 : _MDNSServer.MULTICAST_IPV4;
            const interfaceAddress = isIPv6 ? networkInterface.ipv6 : networkInterface.ipv4;
            if (!interfaceAddress) {
              debug("Warning: no " + (isIPv6 ? "IPv6" : "IPv4") + " address available on " + networkInterface.name);
              try {
                socket.close();
              } catch (error) {
              }
              resolve();
              return;
            }
            try {
              socket.addMembership(multicastAddress, interfaceAddress);
              socket.setMulticastInterface(isIPv6 ? interfaceAddress + "%" + networkInterface.name : interfaceAddress);
              socket.setMulticastTTL(_MDNSServer.MDNS_TTL);
              socket.setTTL(_MDNSServer.MDNS_TTL);
              socket.setMulticastLoopback(true);
              this.sockets.set(isIPv6 ? networkInterface.name + "/6" : networkInterface.name, socket);
              resolve();
            } catch (error) {
              try {
                socket.close();
              } catch (error2) {
                debug("Error while closing socket which failed to bind. Error may be expected: " + error2.message);
              }
              reject(new Error("Error binding socket on " + networkInterface.name + ": " + error.stack));
            }
          });
        });
      }
      handleMessage(name, buffer, rinfo, family) {
        if (!this.bound) {
          return;
        }
        const networkInterface = this.networkManager.getInterface(name);
        if (!networkInterface) {
          debug("Received packet on non existing network interface: %s!", name);
          return;
        }
        if (this.checkIfPacketWasPreviouslySentFromUs(networkInterface.name, buffer)) {
          return;
        }
        const isIPv6 = family === "IPv6";
        if (isIPv6) {
          if (networkInterface.loopback !== rinfo.address.includes("%lo")) {
            debug("Received packet on a %s interface (%s) which is coming from a %s interface (%s)", networkInterface.loopback ? "loopback" : "non-loopback", name, rinfo.address.includes("%lo") ? "loopback" : "non-loopback", rinfo.address);
          }
        } else {
          const ip4Netaddress = (0, domain_formatter_1.getNetAddress)(rinfo.address, networkInterface.ip4Netmask);
          if (networkInterface.loopback) {
            if (ip4Netaddress !== networkInterface.ipv4Netaddress) {
              return;
            }
          } else if (this.networkManager.isLoopbackNetaddressV4(ip4Netaddress)) {
            debug("Received packet on interface '%s' which is not coming from the same subnet: %o", name, { address: rinfo.address, netaddress: ip4Netaddress, interface: networkInterface.ipv4 });
            return;
          }
        }
        let packet;
        try {
          packet = DNSPacket_1.DNSPacket.decode(rinfo, buffer);
        } catch (error) {
          debug("Received a malformed packet from %o on interface %s. This might or might not be a problem. Here is the received packet for debugging purposes '%s'. Packet decoding failed with %s", rinfo, name, buffer.toString("base64"), error.stack);
          return;
        }
        if (packet.opcode !== 0) {
          return;
        }
        if (packet.rcode !== 0) {
          return;
        }
        const endpoint = {
          address: rinfo.address,
          port: rinfo.port,
          interface: name + (isIPv6 ? "/6" : "")
        };
        if (packet.type === 0) {
          try {
            this.handler.handleQuery(packet, endpoint);
          } catch (error) {
            console.warn("Error occurred handling incoming (on " + name + ") dns query packet: " + error.stack);
          }
        } else if (packet.type === 1) {
          if (rinfo.port !== _MDNSServer.MDNS_PORT) {
            return;
          }
          try {
            this.handler.handleResponse(packet, endpoint);
          } catch (error) {
            console.warn("Error occurred handling incoming (on " + name + ") dns response packet: " + error.stack);
          }
        }
      }
      static isSilencedSocketError(error) {
        const silenced = error.message.includes("EADDRNOTAVAIL") || error.message.includes("EHOSTDOWN") || error.message.includes("ENETUNREACH") || error.message.includes("EHOSTUNREACH") || error.message.includes("EPERM") || error.message.includes("EINVAL");
        if (silenced) {
          debug("Silenced and ignored error (This is/should not be a problem, this message is only for informational purposes): " + error.message);
        }
        return silenced;
      }
      static logSocketError(name, error) {
        console.warn(`Encountered MDNS socket error on socket '${name}' : ${error.stack}`);
        return;
      }
      handleUpdatedNetworkInterfaces(networkUpdate) {
        if (networkUpdate.removed) {
          for (const networkInterface of networkUpdate.removed) {
            let socket = this.sockets.get(networkInterface.name);
            this.sockets.delete(networkInterface.name);
            this.sentPackets.delete(networkInterface.name);
            if (socket) {
              socket.close();
            }
            socket = this.sockets.get(networkInterface.name + "/6");
            this.sockets.delete(networkInterface.name + "/6");
            this.sentPackets.delete(networkInterface.name + "/6");
            if (socket) {
              socket.close();
            }
          }
        }
        if (networkUpdate.changes) {
          for (const change of networkUpdate.changes) {
            let socket = this.sockets.get(change.name);
            if (!change.outdatedIpv4 && change.updatedIpv4) {
              debug("IPv4 address appeared on changed interface %s (was undefined, now %s). Adding membership.", change.name, change.updatedIpv4);
              if (socket) {
                try {
                  socket.addMembership(_MDNSServer.MULTICAST_IPV4, change.updatedIpv4);
                  socket.setMulticastInterface(change.updatedIpv4);
                } catch (error) {
                  debug("Error adding membership for newly appeared IPv4 on %s: %s", change.name, error.message);
                }
              }
            } else if (change.outdatedIpv4 && !change.updatedIpv4) {
              debug("IPv4 address disappeared on changed interface %s (was %s, now undefined). Dropping membership.", change.name, change.outdatedIpv4);
              if (socket) {
                try {
                  socket.dropMembership(_MDNSServer.MULTICAST_IPV4, change.outdatedIpv4);
                } catch (error) {
                  debug("Error dropping membership for disappeared IPv4 on %s: %s", change.name, error.message);
                }
              }
            } else if (socket && change.outdatedIpv4 && change.updatedIpv4) {
              try {
                socket.dropMembership(_MDNSServer.MULTICAST_IPV4, change.outdatedIpv4);
              } catch (error) {
                debug("Thrown unexpected error when dropping outdated address membership: " + error.message);
              }
              try {
                socket.addMembership(_MDNSServer.MULTICAST_IPV4, change.updatedIpv4);
              } catch (error) {
                debug("Thrown unexpected error when adding new address membership: " + error.message);
              }
              socket.setMulticastInterface(change.updatedIpv4);
            }
            socket = this.sockets.get(change.name + "/6");
            if (socket && change.outdatedIpv6 && change.updatedIpv6) {
              try {
                socket.dropMembership(_MDNSServer.MULTICAST_IPV6, change.outdatedIpv6);
              } catch (error) {
                debug("Thrown unexpected error when dropping outdated address membership: " + error.message);
              }
              try {
                socket.addMembership(_MDNSServer.MULTICAST_IPV6, change.updatedIpv6);
              } catch (error) {
                debug("Thrown unexpected error when adding new address membership: " + error.message);
              }
            }
          }
        }
        if (networkUpdate.added) {
          for (const networkInterface of networkUpdate.added) {
            this.advertiseFamilies.forEach((family) => {
              const socket = this.createDgramSocket(networkInterface.name, true, family === "IPv6" ? "udp6" : "udp4");
              this.bindSocket(socket, networkInterface, family).catch((reason) => {
                console.log("Could not bind detected network interface: " + reason.stack);
              });
            });
          }
        }
      }
    };
    exports2.MDNSServer = MDNSServer;
    MDNSServer.DEFAULT_IP4_HEADER = 20;
    MDNSServer.DEFAULT_IP6_HEADER = 40;
    MDNSServer.UDP_HEADER = 8;
    MDNSServer.MDNS_PORT = 5353;
    MDNSServer.MDNS_TTL = 255;
    MDNSServer.MULTICAST_IPV4 = "224.0.0.251";
    MDNSServer.MULTICAST_IPV6 = "FF02::FB";
    MDNSServer.SEND_TIMEOUT = 200;
    MDNSServer.SENT_PACKETS_TTL = 5e3;
  }
});

// node_modules/@homebridge/ciao/lib/responder/Announcer.js
var require_Announcer = __commonJS({
  "node_modules/@homebridge/ciao/lib/responder/Announcer.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: true });
    exports2.Announcer = void 0;
    var tslib_1 = (init_tslib_es6(), __toCommonJS(tslib_es6_exports));
    var assert_1 = tslib_1.__importDefault(require("assert"));
    var debug_1 = tslib_1.__importDefault(require_src());
    var DNSPacket_1 = require_DNSPacket();
    var MDNSServer_1 = require_MDNSServer();
    var promise_utils_1 = require_promise_utils();
    var debug = (0, debug_1.default)("ciao:Announcer");
    var Announcer = class _Announcer {
      constructor(server, service, options) {
        this.repetitions = 1;
        this.announceIntervalIncreaseFactor = 2;
        this.goodbye = false;
        this.sentAnnouncements = 0;
        this.sentLastAnnouncement = false;
        this.nextInterval = 1e3;
        this.nextAnnouncementTime = 0;
        (0, assert_1.default)(server, "server must be defined");
        (0, assert_1.default)(service, "service must be defined");
        this.server = server;
        this.service = service;
        if (options) {
          if (options.repetitions !== void 0) {
            this.repetitions = options.repetitions;
          }
          if (options.goodbye) {
            this.goodbye = true;
          }
        }
        (0, assert_1.default)(this.repetitions > 0 && this.repetitions <= 8, "repetitions must in [1;8]");
      }
      announce() {
        debug("[%s] Sending %s for service", this.service.getFQDN(), this.goodbye ? "goodbye" : "announcement");
        if (!this.goodbye) {
          this.service.rebuildServiceRecords();
        }
        return this.promise = new Promise((resolve, reject) => {
          this.promiseResolve = resolve;
          this.promiseReject = reject;
          this.timer = setTimeout(this.sendAnnouncement.bind(this), 0);
          this.timer.unref();
          this.nextAnnouncementTime = Date.now();
        });
      }
      async cancel() {
        debug("[%s] Canceling %s", this.service.getFQDN(), this.goodbye ? "goodbye" : "announcement");
        if (this.timer) {
          clearTimeout(this.timer);
          this.timer = void 0;
        }
        this.promiseReject(_Announcer.CANCEL_REASON);
        return this.awaitAnnouncement().catch((reason) => {
          if (reason !== _Announcer.CANCEL_REASON) {
            return Promise.reject(reason);
          }
        });
      }
      hasSentLastAnnouncement() {
        return this.sentLastAnnouncement;
      }
      async awaitAnnouncement() {
        await this.promise;
      }
      isSendingGoodbye() {
        return this.goodbye;
      }
      sendAnnouncement() {
        debug("[%s] Sending %s number %d", this.service.getFQDN(), this.goodbye ? "goodbye" : "announcement", this.sentAnnouncements + 1);
        const records = [
          this.service.ptrRecord(),
          ...this.service.subtypePtrRecords(),
          this.service.srvRecord(),
          this.service.txtRecord()
          // A and AAAA records are added below when sending. Which records get added depends on the network the announcement happens for
        ];
        if (this.goodbye) {
          for (const record of records) {
            record.ttl = 0;
          }
        } else {
          records.push(this.service.metaQueryPtrRecord());
        }
        if (this.sentAnnouncements + 1 >= this.repetitions) {
          this.sentLastAnnouncement = true;
        }
        _Announcer.sendResponseAddingAddressRecords(this.server, this.service, records, this.goodbye).then((results) => {
          const failRatio = (0, MDNSServer_1.SendResultFailedRatio)(results);
          if (failRatio === 1) {
            debug((0, MDNSServer_1.SendResultFormatError)(results, `[${this.service.getFQDN()}] Failed to send ${this.goodbye ? "goodbye" : "announcement"} requests`));
            this.promiseReject(new Error(`${this.goodbye ? "Goodbye" : "Announcement"} failed as of socket errors!`));
            return;
          }
          if (failRatio > 0) {
            debug((0, MDNSServer_1.SendResultFormatError)(results, `Some of the ${this.goodbye ? "goodbye" : "announcement"} requests for '${this.service.getFQDN()}' encountered an error`));
          }
          if (this.service.serviceState !== "announcing") {
            debug("[%s] Service is no longer in announcing state. Stopping. (Received %s)", this.service.getFQDN(), this.service.serviceState);
            return;
          }
          this.sentAnnouncements++;
          if (this.sentAnnouncements >= this.repetitions) {
            this.promiseResolve();
          } else {
            this.timer = setTimeout(this.sendAnnouncement.bind(this), this.nextInterval);
            this.timer.unref();
            this.nextAnnouncementTime = Date.now() + this.nextInterval;
            this.nextInterval *= this.announceIntervalIncreaseFactor;
          }
        });
      }
      static sendResponseAddingAddressRecords(server, service, records, goodbye) {
        const promises = [];
        for (const name of server.getBoundInterfaceNames()) {
          if (!service.advertisesOnInterface(name)) {
            continue;
          }
          const answer = records.concat([]);
          const aRecord = service.aRecord(name);
          const aaaaRecord = service.aaaaRecord(name);
          const aaaaRoutableRecord = service.aaaaRoutableRecord(name);
          const aaaaUniqueLocalRecord = service.aaaaUniqueLocalRecord(name);
          const nsecRecord = service.addressNSECRecord();
          const serviceNsecRecord = service.serviceNSECRecord();
          if (aRecord) {
            if (goodbye) {
              aRecord.ttl = 0;
            }
            answer.push(aRecord);
          }
          if (aaaaRecord) {
            if (goodbye) {
              aaaaRecord.ttl = 0;
            }
            answer.push(aaaaRecord);
          }
          if (aaaaRoutableRecord) {
            if (goodbye) {
              aaaaRoutableRecord.ttl = 0;
            }
            answer.push(aaaaRoutableRecord);
          }
          if (aaaaUniqueLocalRecord) {
            if (goodbye) {
              aaaaUniqueLocalRecord.ttl = 0;
            }
            answer.push(aaaaUniqueLocalRecord);
          }
          if (goodbye) {
            nsecRecord.ttl = 0;
            serviceNsecRecord.ttl = 0;
          }
          const additionals = [];
          additionals.push(nsecRecord, serviceNsecRecord);
          const packet = DNSPacket_1.DNSPacket.createDNSResponsePacketsFromRRSet({
            answers: answer,
            additionals
          });
          let sendPromise;
          try {
            sendPromise = server.send(packet, name);
          } catch (error) {
            sendPromise = Promise.resolve({
              status: "rejected",
              interface: name,
              reason: error instanceof Error ? error : new Error(String(error))
            });
          }
          promises.push(Promise.race([
            sendPromise,
            (0, promise_utils_1.PromiseTimeout)(MDNSServer_1.MDNSServer.SEND_TIMEOUT).then(() => ({
              status: "timeout",
              interface: name
            }))
          ]));
        }
        return Promise.all(promises);
      }
    };
    exports2.Announcer = Announcer;
    Announcer.CANCEL_REASON = "CIAO ANNOUNCEMENT CANCELLED";
  }
});

// node_modules/@homebridge/ciao/lib/util/tiebreaking.js
var require_tiebreaking = __commonJS({
  "node_modules/@homebridge/ciao/lib/util/tiebreaking.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: true });
    exports2.TiebreakingResult = void 0;
    exports2.rrComparator = rrComparator;
    exports2.runTiebreaking = runTiebreaking;
    function rrComparator(recordA, recordB) {
      if (recordA.class !== recordB.class) {
        return recordA.class - recordB.class;
      }
      if (recordA.type !== recordB.type) {
        return recordA.type - recordB.type;
      }
      const aData = recordA.getRawData();
      const bData = recordB.getRawData();
      const maxLength = Math.max(aData.length, bData.length);
      for (let i = 0; i < maxLength; i++) {
        if (i >= aData.length && i < bData.length) {
          return -1;
        } else if (i >= bData.length && i < aData.length) {
          return 1;
        }
        const aByte = aData.readUInt8(i);
        const bByte = bData.readUInt8(i);
        if (aByte !== bByte) {
          return aByte < bByte ? -1 : 1;
        }
      }
      return 0;
    }
    var TiebreakingResult;
    (function(TiebreakingResult2) {
      TiebreakingResult2[TiebreakingResult2["OPPONENT"] = -1] = "OPPONENT";
      TiebreakingResult2[TiebreakingResult2["TIE"] = 0] = "TIE";
      TiebreakingResult2[TiebreakingResult2["HOST"] = 1] = "HOST";
    })(TiebreakingResult || (exports2.TiebreakingResult = TiebreakingResult = {}));
    function runTiebreaking(host, opponent) {
      const maxLength = Math.max(host.length, opponent.length);
      for (let i = 0; i < maxLength; i++) {
        if (i >= host.length && i < opponent.length) {
          return -1;
        } else if (i >= opponent.length && i < host.length) {
          return 1;
        }
        const recordComparison = rrComparator(host[i], opponent[i]);
        if (recordComparison !== 0) {
          return recordComparison;
        }
      }
      return 0;
    }
  }
});

// node_modules/@homebridge/ciao/lib/responder/Prober.js
var require_Prober = __commonJS({
  "node_modules/@homebridge/ciao/lib/responder/Prober.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: true });
    exports2.Prober = void 0;
    var tslib_1 = (init_tslib_es6(), __toCommonJS(tslib_es6_exports));
    var assert_1 = tslib_1.__importDefault(require("assert"));
    var debug_1 = tslib_1.__importDefault(require_src());
    var Question_1 = require_Question();
    var MDNSServer_1 = require_MDNSServer();
    var tiebreaking = tslib_1.__importStar(require_tiebreaking());
    var tiebreaking_1 = require_tiebreaking();
    var PROBE_INTERVAL = 250;
    var LIMITED_PROBE_INTERVAL = 1e3;
    var debug = (0, debug_1.default)("ciao:Prober");
    var Prober = class _Prober {
      constructor(responder, server, service) {
        this.records = [];
        this.currentInterval = PROBE_INTERVAL;
        this.serviceEncounteredNameChange = false;
        this.sentFirstProbeQuery = false;
        this.sentQueriesForCurrentTry = 0;
        this.sentQueries = 0;
        (0, assert_1.default)(responder, "responder must be defined");
        (0, assert_1.default)(server, "server must be defined");
        (0, assert_1.default)(service, "service must be defined");
        this.responder = responder;
        this.server = server;
        this.service = service;
      }
      getService() {
        return this.service;
      }
      /**
       * This method is called to start the actual probing process.
       * Once the service is considered unique on the network and can be announced the promise returns.
       * While probing multiple name changes can happen
       *
       * @returns a promise which returns when the service is considered unique on the network
       */
      probe() {
        debug("Starting to probe for '%s'...", this.service.getFQDN());
        return new Promise((resolve, reject) => {
          this.promiseResolve = resolve;
          this.promiseReject = reject;
          this.timer = setTimeout(this.sendProbeRequest.bind(this), Math.random() * PROBE_INTERVAL);
          this.timer.unref();
        });
      }
      cancel() {
        this.clear();
        this.promiseReject(_Prober.CANCEL_REASON);
      }
      clear() {
        if (this.timer) {
          clearTimeout(this.timer);
          this.timer = void 0;
        }
        this.sentFirstProbeQuery = false;
        this.sentQueriesForCurrentTry = 0;
      }
      /**
       * End the current ongoing probing requests. If
       * @param success
       */
      endProbing(success) {
        this.clear();
        if (success) {
          debug("Probing for '%s' finished successfully", this.service.getFQDN());
          this.promiseResolve();
          if (this.serviceEncounteredNameChange) {
            this.service.informAboutNameUpdates();
          }
        }
      }
      sendProbeRequest() {
        if (this.sentQueriesForCurrentTry === 0) {
          this.records = [
            this.service.srvRecord(),
            this.service.txtRecord(),
            this.service.ptrRecord(),
            ...this.service.subtypePtrRecords(),
            ...this.service.allAddressRecords()
            //...this.service.allReverseAddressMappings(),
          ].sort(tiebreaking_1.rrComparator);
          this.records.forEach((record) => record.flushFlag = false);
        }
        if (this.sentQueriesForCurrentTry >= 3) {
          this.endProbing(true);
          return;
        }
        if (this.sentQueries >= 15) {
          this.currentInterval = LIMITED_PROBE_INTERVAL;
        }
        debug("Sending prober query number %d for '%s'...", this.sentQueriesForCurrentTry + 1, this.service.getFQDN());
        (0, assert_1.default)(this.records.length > 0, "Tried sending probing request for zero record length!");
        const questions = [
          // probes SHOULD be sent with unicast response flag as of the RFC
          // MDNServer might overwrite the QU flag to false, as we can't use unicast if there is another responder on the machine
          new Question_1.Question(this.service.getFQDN(), 255, true),
          new Question_1.Question(this.service.getHostname(), 255, true)
        ];
        let broadcast;
        try {
          broadcast = this.server.sendQueryBroadcast({
            questions,
            // TODO certified homekit accessories only include the main service PTR record
            authorities: this.records
            // include records we want to announce in authorities to support Simultaneous Probe Tiebreaking (RFC 6762 8.2.)
          }, this.service);
        } catch (error) {
          debug(`Failed to build probe queries for '${this.service.getFQDN()}': ${error instanceof Error ? error.message : String(error)}`);
          this.endProbing(false);
          this.promiseReject(error instanceof Error ? error : new Error(String(error)));
          return;
        }
        broadcast.then((results) => {
          const failRatio = (0, MDNSServer_1.SendResultFailedRatio)(results);
          if (failRatio === 1) {
            debug((0, MDNSServer_1.SendResultFormatError)(results, `Failed to send probe queries for '${this.service.getFQDN()}'`));
            this.endProbing(false);
            this.promiseReject(new Error("Probing failed as of socket errors!"));
            return;
          }
          if (failRatio > 0) {
            debug((0, MDNSServer_1.SendResultFormatError)(results, `Some of the probe queries for '${this.service.getFQDN()}' encountered an error`));
          }
          if (this.service.serviceState !== "probing") {
            debug("Service '%s' is no longer in probing state. Stopping.", this.service.getFQDN());
            return;
          }
          this.sentFirstProbeQuery = true;
          this.sentQueriesForCurrentTry++;
          this.sentQueries++;
          this.timer = setTimeout(this.sendProbeRequest.bind(this), this.currentInterval);
          this.timer.unref();
          this.checkLocalConflicts();
        }).catch((error) => {
          var _a;
          console.error(`Probing for '${this.service.getFQDN()}' failed unexpectedly: ${(_a = error === null || error === void 0 ? void 0 : error.message) !== null && _a !== void 0 ? _a : error}`);
        });
      }
      checkLocalConflicts() {
        let containsAnswer = false;
        for (const service of this.responder.getAnnouncedServices()) {
          if (service.getLowerCasedFQDN() === this.service.getLowerCasedFQDN() || service.getLowerCasedHostname() === this.service.getLowerCasedHostname()) {
            containsAnswer = true;
            break;
          }
        }
        if (containsAnswer) {
          debug("Probing for '%s' failed as of local service. Doing a name change", this.service.getFQDN());
          this.handleNameChange();
        }
      }
      handleResponse(packet, endpoint) {
        if (!this.sentFirstProbeQuery || !this.service.advertisesOnInterface(endpoint.interface)) {
          return;
        }
        let containsAnswer = false;
        for (const record of packet.answers.values()) {
          if (record.getLowerCasedName() === this.service.getLowerCasedFQDN() || record.getLowerCasedName() === this.service.getLowerCasedHostname()) {
            containsAnswer = true;
            break;
          }
        }
        for (const record of packet.additionals.values()) {
          if (record.getLowerCasedName() === this.service.getLowerCasedFQDN() || record.getLowerCasedName() === this.service.getLowerCasedHostname()) {
            containsAnswer = true;
            break;
          }
        }
        if (containsAnswer) {
          debug("Probing for '%s' failed. Doing a name change", this.service.getFQDN());
          this.handleNameChange();
        }
      }
      handleNameChange() {
        this.endProbing(false);
        this.service.serviceState = "unannounced";
        this.service.incrementName();
        this.service.serviceState = "probing";
        this.serviceEncounteredNameChange = true;
        this.timer = setTimeout(this.sendProbeRequest.bind(this), 1e3);
        this.timer.unref();
      }
      handleQuery(packet, endpoint) {
        if (!this.sentFirstProbeQuery || !this.service.advertisesOnInterface(endpoint.interface)) {
          return;
        }
        let needsTiebreaking = false;
        for (const question of packet.questions.values()) {
          if (question.getLowerCasedName() === this.service.getLowerCasedFQDN() || question.getLowerCasedName() === this.service.getLowerCasedHostname()) {
            needsTiebreaking = true;
            break;
          }
        }
        if (needsTiebreaking) {
          this.doTiebreaking(packet);
        }
      }
      doTiebreaking(packet) {
        if (!this.sentFirstProbeQuery) {
          return;
        }
        let conflict = packet.authorities.size === 0;
        for (const record of packet.authorities.values()) {
          if (record.getLowerCasedName() === this.service.getLowerCasedFQDN() || record.getLowerCasedName() === this.service.getLowerCasedHostname()) {
            conflict = true;
            break;
          }
        }
        if (!conflict) {
          return;
        }
        const answers = this.records;
        const opponent = Array.from(packet.authorities.values()).sort(tiebreaking.rrComparator);
        const result = tiebreaking.runTiebreaking(answers, opponent);
        if (result === 1) {
          debug("'%s' won the tiebreak. We gonna ignore the other probing request!", this.service.getFQDN());
        } else if (result === -1) {
          debug("'%s' lost the tiebreak. We are waiting a second and try to probe again...", this.service.getFQDN());
          this.endProbing(false);
          this.timer = setTimeout(this.sendProbeRequest.bind(this), 1e3);
          this.timer.unref();
        } else {
        }
      }
    };
    exports2.Prober = Prober;
    Prober.CANCEL_REASON = "CIAO PROBING CANCELLED";
  }
});

// node_modules/@homebridge/ciao/lib/responder/QueryResponse.js
var require_QueryResponse = __commonJS({
  "node_modules/@homebridge/ciao/lib/responder/QueryResponse.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: true });
    exports2.QueryResponse = void 0;
    var DNSPacket_1 = require_DNSPacket();
    var QueryResponse = class {
      constructor(knownAnswers) {
        this.sharedAnswer = false;
        this.dnsPacket = new DNSPacket_1.DNSPacket({
          type: 1
          /* PacketType.RESPONSE */
        });
        this.knownAnswers = knownAnswers;
      }
      asPacket() {
        return this.dnsPacket;
      }
      asString(udpPayloadSize) {
        return this.dnsPacket.asLoggingString(udpPayloadSize);
      }
      containsSharedAnswer() {
        return this.sharedAnswer;
      }
      addAnswer(...records) {
        let addedAny = false;
        for (const record of records) {
          if (this.isKnownAnswer(record)) {
            continue;
          }
          const added = this.dnsPacket.addAnswers(record);
          if (added) {
            addedAny = true;
            if (!record.flushFlag) {
              this.sharedAnswer = true;
            }
          }
        }
        return addedAny;
      }
      addAdditional(...records) {
        let addedAny = false;
        for (const record of records) {
          if (this.isKnownAnswer(record)) {
            continue;
          }
          if (this.dnsPacket.answers.has(record.asString())) {
            continue;
          }
          const added = this.dnsPacket.addAdditionals(record);
          if (added) {
            addedAny = true;
          }
        }
        return addedAny;
      }
      markLegacyUnicastResponse(id, questions) {
        this.dnsPacket.id = id;
        if (questions) {
          this.dnsPacket.addQuestions(...questions);
        }
        this.dnsPacket.answers.forEach((answers) => {
          answers.flushFlag = false;
          answers.ttl = 10;
        });
        this.dnsPacket.additionals.forEach((answers) => {
          answers.flushFlag = false;
          answers.ttl = 10;
        });
        this.dnsPacket.setLegacyUnicastEncoding(true);
      }
      markTruncated() {
        this.dnsPacket.flags.truncation = true;
      }
      hasAnswers() {
        return this.dnsPacket.answers.size > 0;
      }
      isKnownAnswer(record) {
        if (!this.knownAnswers) {
          return false;
        }
        const knownAnswer = this.knownAnswers.get(record.asString());
        return knownAnswer !== void 0 && knownAnswer.ttl > record.ttl / 2;
      }
      static combineResponses(responses, udpPayloadSize) {
        for (let i = 0; i < responses.length - 1; i++) {
          const current = responses[i];
          const currentPacket = current.dnsPacket;
          const next = responses[i + 1];
          const nextPacket = next.dnsPacket;
          if (currentPacket.canBeCombinedWith(nextPacket, udpPayloadSize)) {
            currentPacket.combineWith(nextPacket);
            responses.splice(i + 1, 1);
            current.sharedAnswer = current.sharedAnswer || next.sharedAnswer;
            i--;
          }
        }
      }
    };
    exports2.QueryResponse = QueryResponse;
  }
});

// node_modules/@homebridge/ciao/lib/responder/QueuedResponse.js
var require_QueuedResponse = __commonJS({
  "node_modules/@homebridge/ciao/lib/responder/QueuedResponse.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: true });
    exports2.QueuedResponse = void 0;
    var QueuedResponse = class _QueuedResponse {
      constructor(packet, interfaceName) {
        this.timeOfCreation = Date.now();
        this.estimatedTimeToBeSent = 0;
        this.delay = -1;
        this.packet = packet;
        this.interfaceName = interfaceName;
      }
      getPacket() {
        return this.packet;
      }
      /**
       * This method returns the total delay of the represented dns response packet.
       * If this QueuedResponse consists of already combined packets
       * (meaning other packets already got delayed in order to be sent out with this packet),
       * the totalDelay will represent the maximum delay of any contained packet.
       *
       * @returns The total delay.
       */
      getTimeSinceCreation() {
        return Date.now() - this.timeOfCreation;
      }
      getTimeTillSent() {
        return Math.max(0, this.estimatedTimeToBeSent - Date.now());
      }
      calculateRandomDelay() {
        this.delay = Math.random() * 100 + 20;
        this.estimatedTimeToBeSent = Date.now() + this.delay;
      }
      scheduleResponse(callback) {
        this.timer = setTimeout(callback, this.delay);
        this.timer.unref();
      }
      delayWouldBeInTimelyManner(next) {
        const delay = next.estimatedTimeToBeSent - this.timeOfCreation;
        return delay <= _QueuedResponse.MAX_DELAY;
      }
      /**
       * Combines this queue response packet with the {@code next} queued response packet if those can be combined.
       * Packets can be combined if the udpPayloadSize allows for it AND if the current packet
       * won't be delayed more than 500 ms from its time of creation AND the packets get sent on the same interface.
       *
       * @param next - A queued response which is schedule AFTER the current queued response.
       * @returns {@code true} will be returned if the queued response was combined with the specified {@code next} response.
       */
      combineWithNextPacketIfPossible(next) {
        if (this.interfaceName !== next.interfaceName) {
          return false;
        }
        if (!next.packet.canBeCombinedWith(this.packet)) {
          return false;
        }
        next.packet.combineWith(this.packet);
        next.timeOfCreation = Math.min(this.timeOfCreation, next.timeOfCreation);
        if (this.timer) {
          clearTimeout(this.timer);
          this.timer = void 0;
        }
        this.delayed = true;
        return true;
      }
      cancel() {
        if (this.timer) {
          clearTimeout(this.timer);
          this.timer = void 0;
        }
      }
      combineWithUniqueResponseIfPossible(response, interfaceName) {
        if (this.interfaceName !== interfaceName) {
          return false;
        }
        if (!this.packet.canBeCombinedWith(response.asPacket())) {
          return false;
        }
        this.packet.combineWith(response.asPacket());
        return true;
      }
    };
    exports2.QueuedResponse = QueuedResponse;
    QueuedResponse.MAX_DELAY = 500;
  }
});

// node_modules/@homebridge/ciao/lib/responder/TruncatedQuery.js
var require_TruncatedQuery = __commonJS({
  "node_modules/@homebridge/ciao/lib/responder/TruncatedQuery.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: true });
    exports2.TruncatedQuery = exports2.TruncatedQueryEvent = exports2.TruncatedQueryResult = void 0;
    var events_1 = require("events");
    var TruncatedQueryResult;
    (function(TruncatedQueryResult2) {
      TruncatedQueryResult2[TruncatedQueryResult2["ABORT"] = 1] = "ABORT";
      TruncatedQueryResult2[TruncatedQueryResult2["AGAIN_TRUNCATED"] = 2] = "AGAIN_TRUNCATED";
      TruncatedQueryResult2[TruncatedQueryResult2["FINISHED"] = 3] = "FINISHED";
    })(TruncatedQueryResult || (exports2.TruncatedQueryResult = TruncatedQueryResult = {}));
    var TruncatedQueryEvent;
    (function(TruncatedQueryEvent2) {
      TruncatedQueryEvent2["TIMEOUT"] = "timeout";
    })(TruncatedQueryEvent || (exports2.TruncatedQueryEvent = TruncatedQueryEvent = {}));
    var TruncatedQuery = class extends events_1.EventEmitter {
      constructor(packet) {
        super();
        this.arrivedPackets = 1;
        this.timeOfArrival = Date.now();
        this.packet = packet;
        this.timer = this.resetTimer();
      }
      getPacket() {
        return this.packet;
      }
      getArrivedPacketCount() {
        return this.arrivedPackets;
      }
      getTotalWaitTime() {
        return Date.now() - this.timeOfArrival;
      }
      appendDNSPacket(packet) {
        this.packet.combineWith(packet);
        this.arrivedPackets++;
        if (packet.flags.truncation) {
          const time = Date.now();
          if (time - this.timeOfArrival > 5 * 1e3) {
            return 1;
          }
          this.resetTimer();
          return 2;
        } else {
          clearTimeout(this.timer);
          this.removeAllListeners();
          return 3;
        }
      }
      resetTimer() {
        if (this.timer) {
          clearTimeout(this.timer);
        }
        this.timer = setTimeout(this.timeout.bind(this), 400 + Math.random() * 100);
        this.timer.unref();
        return this.timer;
      }
      timeout() {
        this.emit(
          "timeout"
          /* TruncatedQueryEvent.TIMEOUT */
        );
        this.removeAllListeners();
      }
    };
    exports2.TruncatedQuery = TruncatedQuery;
  }
});

// node_modules/@homebridge/ciao/lib/util/sorted-array.js
var require_sorted_array = __commonJS({
  "node_modules/@homebridge/ciao/lib/util/sorted-array.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: true });
    exports2.sortedInsert = sortedInsert;
    function sortedInsert(array, element, comparator) {
      let low = 0;
      let high = array.length - 1;
      let destination = -1;
      while (low < high) {
        const mid = Math.floor((low + high) / 2);
        const comparison = comparator(element, array[mid]);
        if (comparison === 0) {
          destination = mid + 1;
          break;
        }
        if (comparison < 0) {
          high = mid - 1;
        } else {
          low = mid + 1;
        }
      }
      if (array.length === 0) {
        destination = 0;
      } else if (destination < 0) {
        if (comparator(element, array[low]) > 0) {
          destination = low + 1;
        } else {
          destination = low;
        }
      }
      array.splice(destination, 0, element);
    }
  }
});

// node_modules/@homebridge/ciao/lib/Responder.js
var require_Responder = __commonJS({
  "node_modules/@homebridge/ciao/lib/Responder.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: true });
    exports2.Responder = void 0;
    var tslib_1 = (init_tslib_es6(), __toCommonJS(tslib_es6_exports));
    var assert_1 = tslib_1.__importDefault(require("assert"));
    var debug_1 = tslib_1.__importDefault(require_src());
    var CiaoService_1 = require_CiaoService();
    var DNSPacket_1 = require_DNSPacket();
    var Question_1 = require_Question();
    var AAAARecord_1 = require_AAAARecord();
    var ARecord_1 = require_ARecord();
    var PTRRecord_1 = require_PTRRecord();
    var SRVRecord_1 = require_SRVRecord();
    var TXTRecord_1 = require_TXTRecord();
    var MDNSServer_1 = require_MDNSServer();
    var Announcer_1 = require_Announcer();
    var Prober_1 = require_Prober();
    var QueryResponse_1 = require_QueryResponse();
    var QueuedResponse_1 = require_QueuedResponse();
    var TruncatedQuery_1 = require_TruncatedQuery();
    var errors_1 = require_errors();
    var promise_utils_1 = require_promise_utils();
    var sorted_array_1 = require_sorted_array();
    var debug = (0, debug_1.default)("ciao:Responder");
    var queuedResponseComparator = (a, b) => {
      return a.estimatedTimeToBeSent - b.estimatedTimeToBeSent;
    };
    var ConflictType;
    (function(ConflictType2) {
      ConflictType2[ConflictType2["NO_CONFLICT"] = 0] = "NO_CONFLICT";
      ConflictType2[ConflictType2["CONFLICTING_RDATA"] = 1] = "CONFLICTING_RDATA";
      ConflictType2[ConflictType2["CONFLICTING_TTL"] = 2] = "CONFLICTING_TTL";
    })(ConflictType || (ConflictType = {}));
    var Responder = class _Responder {
      /**
       * Refer to {@link getResponder} in the index file
       *
       * @private should not be used directly. Please use the getResponder method defined in index file.
       */
      static getResponder(options) {
        const optionsString = options ? JSON.stringify(options) : "";
        const responder = this.INSTANCES.get(optionsString);
        if (responder) {
          responder.refCount++;
          return responder;
        } else {
          const responder2 = new _Responder(options);
          this.INSTANCES.set(optionsString, responder2);
          responder2.optionsString = optionsString;
          return responder2;
        }
      }
      constructor(options) {
        this.refCount = 1;
        this.optionsString = "";
        this.bound = false;
        this.announcedServices = /* @__PURE__ */ new Map();
        this.servicePointer = /* @__PURE__ */ new Map();
        this.truncatedQueries = {};
        this.delayedMulticastResponses = [];
        this.server = new MDNSServer_1.MDNSServer(this, options);
        this.promiseChain = this.start();
        this.server.getNetworkManager().on("network-update", this.handleNetworkUpdate.bind(this));
        this.ignoreUnicastResponseFlag = options === null || options === void 0 ? void 0 : options.ignoreUnicastResponseFlag;
        if (options === null || options === void 0 ? void 0 : options.periodicBroadcasts) {
          this.broadcastInterval = setTimeout(this.handlePeriodicBroadcasts.bind(this), 3e4).unref();
        }
      }
      handlePeriodicBroadcasts() {
        this.broadcastInterval = void 0;
        debug("Sending periodic announcement on " + Array.from(this.server.getNetworkManager().getInterfaceMap().keys()).join(", "));
        const boundInterfaceNames = Array.from(this.server.getBoundInterfaceNames());
        for (const networkInterface of this.server.getNetworkManager().getInterfaceMap().values()) {
          const question = new Question_1.Question("_hap._tcp.local.", 12, false);
          let responses4 = [], responses6 = [];
          if (boundInterfaceNames.includes(networkInterface.name)) {
            responses4 = this.answerQuestion(question, {
              port: 5353,
              address: networkInterface.ipv4Netaddress,
              interface: networkInterface.name
            });
          }
          if (boundInterfaceNames.includes(networkInterface.name + "/6")) {
            responses6 = this.answerQuestion(question, {
              port: 5353,
              address: networkInterface.ipv6,
              interface: networkInterface.name + "/6"
            });
          }
          const responses = [...responses4, ...responses6];
          QueryResponse_1.QueryResponse.combineResponses(responses);
          for (const response of responses) {
            if (!response.hasAnswers()) {
              continue;
            }
            this.server.sendResponse(response.asPacket(), networkInterface.name);
          }
        }
        this.broadcastInterval = setTimeout(this.handlePeriodicBroadcasts.bind(this), Math.random() * 3e3 + 27e3).unref();
      }
      /**
       * Creates a new CiaoService instance and links it to this Responder instance.
       *
       * @param {ServiceOptions} options - Defines all information about the service which should be created.
       * @returns The newly created {@link CiaoService} instance can be used to advertise and manage the created service.
       */
      createService(options) {
        const service = new CiaoService_1.CiaoService(this.server.getNetworkManager(), options);
        service.on("publish", this.advertiseService.bind(this, service));
        service.on("unpublish", this.unpublishService.bind(this, service));
        service.on("republish", this.republishService.bind(this, service));
        service.on("records-update", this.handleServiceRecordUpdate.bind(this, service));
        service.on("records-update-interface", this.handleServiceRecordUpdateOnInterface.bind(this, service));
        return service;
      }
      /**
       * This method should be called when you want to unpublish all service exposed by this Responder.
       * This method SHOULD be called before the node application exists, so any host on the
       * network is informed of the shutdown of this machine.
       * Calling the shutdown method is mandatory for a clean termination (sending goodbye packets).
       *
       * The shutdown method must only be called ONCE.
       *
       * @returns The Promise resolves once all goodbye packets were sent
       * (or immediately if any other users have a reference to this Responder instance).
       */
      shutdown() {
        this.refCount--;
        if (this.refCount > 0) {
          return Promise.resolve();
        }
        if (this.currentProber) {
          this.currentProber.cancel();
        }
        if (this.broadcastInterval) {
          clearTimeout(this.broadcastInterval);
        }
        for (const response of this.delayedMulticastResponses) {
          response.cancel();
        }
        this.delayedMulticastResponses.splice(0);
        _Responder.INSTANCES.delete(this.optionsString);
        debug("Shutting down Responder...");
        const promises = [];
        for (const service of this.announcedServices.values()) {
          promises.push(this.unpublishService(service));
        }
        return Promise.all(promises).then(() => {
          this.server.shutdown();
          this.bound = false;
        });
      }
      getAnnouncedServices() {
        return this.announcedServices.values();
      }
      start() {
        if (this.bound) {
          throw new Error("Server is already bound!");
        }
        this.bound = true;
        return this.server.bind();
      }
      advertiseService(service, callback) {
        if (service.serviceState === "announced") {
          throw new Error("Can't publish a service that is already announced. Received " + service.serviceState + " for service " + service.getFQDN());
        } else if (service.serviceState === "probing") {
          return this.promiseChain.then(() => {
            if (service.currentAnnouncer) {
              return service.currentAnnouncer.awaitAnnouncement();
            }
          });
        } else if (service.serviceState === "announcing") {
          (0, assert_1.default)(service.currentAnnouncer, "Service is in state ANNOUNCING though has no linked announcer!");
          if (service.currentAnnouncer.isSendingGoodbye()) {
            return service.currentAnnouncer.awaitAnnouncement().then(() => this.advertiseService(service, callback));
          } else {
            return service.currentAnnouncer.cancel().then(() => this.advertiseService(service, callback));
          }
        }
        debug("[%s] Going to advertise service...", service.getFQDN());
        this.promiseChain = this.promiseChain.then(() => {
          if (service.isDestroyed()) {
            throw Prober_1.Prober.CANCEL_REASON;
          }
          service.rebuildServiceRecords();
          return this.probe(service);
        });
        return this.promiseChain.then(() => {
          if (service.isDestroyed()) {
            service.serviceState = "unannounced";
            callback();
            return;
          }
          this.announce(service).catch((reason) => {
            debug(`[${service.getFQDN()}] failed announcing with reason: ${reason}. Trying again in 2 seconds!`);
            return (0, promise_utils_1.PromiseTimeout)(2e3).then(() => this.advertiseService(service, () => {
            }));
          }).catch((error) => {
            var _a;
            console.error(`[${service.getFQDN()}] giving up advertising after retry: ${(_a = error === null || error === void 0 ? void 0 : error.message) !== null && _a !== void 0 ? _a : error}`);
          });
          callback();
        }, (reason) => {
          if (reason === Prober_1.Prober.CANCEL_REASON) {
            callback();
          } else {
            debug(`[${service.getFQDN()}] failed probing with reason: ${reason}. Trying again in 2 seconds!`);
            return (0, promise_utils_1.PromiseTimeout)(2e3).then(() => this.advertiseService(service, callback));
          }
        });
      }
      async republishService(service, callback, delayAnnounce = false) {
        if (service.serviceState !== "announced" && service.serviceState !== "announcing") {
          throw new Error("Can't unpublish a service which isn't announced yet. Received " + service.serviceState + " for service " + service.getFQDN());
        }
        debug("[%s] Readvertising service...", service.getFQDN());
        if (service.serviceState === "announcing") {
          (0, assert_1.default)(service.currentAnnouncer, "Service is in state ANNOUNCING though has no linked announcer!");
          const promise = service.currentAnnouncer.isSendingGoodbye() ? service.currentAnnouncer.awaitAnnouncement() : service.currentAnnouncer.cancel();
          return promise.then(() => this.advertiseService(service, callback));
        }
        this.clearService(service);
        service.serviceState = "unannounced";
        if (delayAnnounce) {
          return (0, promise_utils_1.PromiseTimeout)(1e3).then(() => this.advertiseService(service, callback));
        } else {
          return this.advertiseService(service, callback);
        }
      }
      unpublishService(service, callback) {
        if (service.serviceState === "unannounced") {
          throw new Error("Can't unpublish a service which isn't announced yet. Received " + service.serviceState + " for service " + service.getFQDN());
        }
        if (service.serviceState === "announced" || service.serviceState === "announcing") {
          if (service.serviceState === "announcing") {
            (0, assert_1.default)(service.currentAnnouncer, "Service is in state ANNOUNCING though has no linked announcer!");
            if (service.currentAnnouncer.isSendingGoodbye()) {
              return service.currentAnnouncer.awaitAnnouncement();
            }
            return service.currentAnnouncer.cancel().then(() => {
              service.serviceState = "announced";
              return this.unpublishService(service, callback);
            });
          }
          debug("[%s] Removing service from the network", service.getFQDN());
          this.clearService(service);
          service.serviceState = "unannounced";
          let promise = this.goodbye(service);
          if (callback) {
            promise = promise.then(() => callback(), (reason) => {
              console.log(`[${service.getFQDN()}] failed goodbye with reason: ${reason}.`);
              callback();
            });
          }
          return promise;
        } else if (service.serviceState === "probing") {
          debug("[%s] Canceling probing", service.getFQDN());
          if (this.currentProber && this.currentProber.getService() === service) {
            this.currentProber.cancel();
            this.currentProber = void 0;
          }
          service.serviceState = "unannounced";
        }
        if (typeof callback === "function") {
          callback();
        }
        return Promise.resolve();
      }
      clearService(service) {
        const serviceFQDN = service.getLowerCasedFQDN();
        const typePTR = service.getLowerCasedTypePTR();
        const subtypePTRs = service.getLowerCasedSubtypePTRs();
        this.removePTR(_Responder.SERVICE_TYPE_ENUMERATION_NAME, typePTR);
        this.removePTR(typePTR, serviceFQDN);
        if (subtypePTRs) {
          for (const ptr of subtypePTRs) {
            this.removePTR(ptr, serviceFQDN);
          }
        }
        this.announcedServices.delete(service.getLowerCasedFQDN());
      }
      addPTR(ptr, name) {
        const names = this.servicePointer.get(ptr);
        if (names) {
          if (!names.includes(name)) {
            names.push(name);
          }
        } else {
          this.servicePointer.set(ptr, [name]);
        }
      }
      removePTR(ptr, name) {
        const names = this.servicePointer.get(ptr);
        if (names) {
          const index = names.indexOf(name);
          if (index !== -1) {
            names.splice(index, 1);
          }
          if (names.length === 0) {
            this.servicePointer.delete(ptr);
          }
        }
      }
      probe(service) {
        if (service.serviceState !== "unannounced") {
          throw new Error("Can't probe for a service which is announced already. Received " + service.serviceState + " for service " + service.getFQDN());
        }
        service.serviceState = "probing";
        (0, assert_1.default)(this.currentProber === void 0, "Tried creating new Prober when there already was one active!");
        this.currentProber = new Prober_1.Prober(this, this.server, service);
        return this.currentProber.probe().then(() => {
          this.currentProber = void 0;
          service.serviceState = "probed";
        }, (reason) => {
          service.serviceState = "unannounced";
          this.currentProber = void 0;
          return Promise.reject(reason);
        });
      }
      announce(service) {
        if (service.serviceState !== "probed") {
          throw new Error("Cannot announce service which was not probed unique. Received " + service.serviceState + " for service " + service.getFQDN());
        }
        (0, assert_1.default)(service.currentAnnouncer === void 0, "Service " + service.getFQDN() + " is already announcing!");
        service.serviceState = "announcing";
        const announcer = new Announcer_1.Announcer(this.server, service, {
          repetitions: 3
        });
        service.currentAnnouncer = announcer;
        const serviceFQDN = service.getLowerCasedFQDN();
        const typePTR = service.getLowerCasedTypePTR();
        const subtypePTRs = service.getLowerCasedSubtypePTRs();
        this.addPTR(_Responder.SERVICE_TYPE_ENUMERATION_NAME, typePTR);
        this.addPTR(typePTR, serviceFQDN);
        if (subtypePTRs) {
          for (const ptr of subtypePTRs) {
            this.addPTR(ptr, serviceFQDN);
          }
        }
        this.announcedServices.set(serviceFQDN, service);
        return announcer.announce().then(() => {
          service.serviceState = "announced";
          service.currentAnnouncer = void 0;
        }, (reason) => {
          service.serviceState = "unannounced";
          service.currentAnnouncer = void 0;
          this.clearService(service);
          if (reason !== Announcer_1.Announcer.CANCEL_REASON) {
            return Promise.reject(reason);
          }
        });
      }
      handleServiceRecordUpdate(service, response, callback) {
        var _a;
        if (service.serviceState !== "announced") {
          throw new Error("Cannot update txt of service which is not announced yet. Received " + service.serviceState + " for service " + service.getFQDN());
        }
        debug("[%s] Updating %d record(s) for given service!", service.getFQDN(), response.answers.length + (((_a = response.additionals) === null || _a === void 0 ? void 0 : _a.length) || 0));
        this.server.sendResponseBroadcast(response, service).then((results) => {
          const failRatio = (0, MDNSServer_1.SendResultFailedRatio)(results);
          if (failRatio === 1) {
            console.log((0, MDNSServer_1.SendResultFormatError)(results, `Failed to send records update for '${service.getFQDN()}'`));
            if (callback) {
              callback(new Error("Updating records failed as of socket errors!"));
            }
            return;
          }
          if (failRatio > 0) {
            debug((0, MDNSServer_1.SendResultFormatError)(results, `Some of the record updates for '${service.getFQDN()}' failed`));
          }
          if (callback) {
            callback();
          }
        }, (reason) => {
          var _a2;
          console.log(`[${service.getFQDN()}] failed to broadcast records update: ${(_a2 = reason === null || reason === void 0 ? void 0 : reason.message) !== null && _a2 !== void 0 ? _a2 : reason}`);
          if (callback) {
            callback(reason instanceof Error ? reason : new Error(String(reason)));
          }
        });
      }
      handleServiceRecordUpdateOnInterface(service, name, records, callback) {
        if (service.serviceState !== "announced") {
          throw new Error("Cannot update txt of service which is not announced yet. Received " + service.serviceState + " for service " + service.getFQDN());
        }
        debug("[%s] Updating %d record(s) for given service on interface %s!", service.getFQDN(), records.length, name);
        const packet = DNSPacket_1.DNSPacket.createDNSResponsePacketsFromRRSet({ answers: records });
        this.server.sendResponse(packet, name, callback);
      }
      goodbye(service) {
        (0, assert_1.default)(service.currentAnnouncer === void 0, "Service " + service.getFQDN() + " is already announcing!");
        service.serviceState = "announcing";
        const announcer = new Announcer_1.Announcer(this.server, service, {
          repetitions: 1,
          goodbye: true
        });
        service.currentAnnouncer = announcer;
        return announcer.announce().then(() => {
          service.serviceState = "unannounced";
          service.currentAnnouncer = void 0;
        }, (reason) => {
          service.serviceState = "unannounced";
          service.currentAnnouncer = void 0;
          if (reason !== Announcer_1.Announcer.CANCEL_REASON) {
            return Promise.reject(reason);
          }
        });
      }
      handleNetworkUpdate(change) {
        for (const service of this.announcedServices.values()) {
          service.handleNetworkInterfaceUpdate(change);
        }
      }
      /**
       * @private method called by the MDNSServer when an incoming query needs to be handled
       */
      handleQuery(packet, endpoint) {
        const start = Date.now();
        const endpointId = endpoint.address + ":" + endpoint.port + ":" + endpoint.interface;
        const previousQuery = this.truncatedQueries[endpointId];
        if (previousQuery) {
          const truncatedQueryResult = previousQuery.appendDNSPacket(packet);
          switch (truncatedQueryResult) {
            case 1:
              delete this.truncatedQueries[endpointId];
              debug("[%s] Aborting to wait for more truncated queries. Waited a total of %d ms receiving %d queries", endpointId, previousQuery.getTotalWaitTime(), previousQuery.getArrivedPacketCount());
              return;
            case 2:
              debug("[%s] Received a query marked as truncated, waiting for more to arrive", endpointId);
              return;
            // wait for the next packet
            case 3:
              delete this.truncatedQueries[endpointId];
              packet = previousQuery.getPacket();
              debug("[%s] Last part of the truncated query arrived. Received %d packets taking a total of %d ms", endpointId, previousQuery.getArrivedPacketCount(), previousQuery.getTotalWaitTime());
              break;
          }
        } else if (packet.flags.truncation) {
          debug("Received truncated query from " + JSON.stringify(endpoint) + " waiting for more to come!");
          const truncatedQuery = new TruncatedQuery_1.TruncatedQuery(packet);
          this.truncatedQueries[endpointId] = truncatedQuery;
          truncatedQuery.on("timeout", () => {
            debug("[%s] Timeout passed since the last truncated query was received. Discarding %d packets received in %d ms.", endpointId, truncatedQuery.getArrivedPacketCount(), truncatedQuery.getTotalWaitTime());
            delete this.truncatedQueries[endpointId];
          });
          return;
        }
        const isUnicastQuerier = endpoint.port !== MDNSServer_1.MDNSServer.MDNS_PORT;
        const isProbeQuery = packet.authorities.size > 0;
        let udpPayloadSize = void 0;
        for (const record of packet.additionals.values()) {
          if (record.type === 41) {
            udpPayloadSize = record.udpPayloadSize;
            break;
          }
        }
        const multicastResponses = [];
        const unicastResponses = [];
        packet.questions.forEach((question) => {
          const responses = this.answerQuestion(question, endpoint, packet.answers);
          if (isUnicastQuerier || question.unicastResponseFlag && !this.ignoreUnicastResponseFlag) {
            unicastResponses.push(...responses);
          } else {
            multicastResponses.push(...responses);
          }
        });
        if (this.currentProber) {
          this.currentProber.handleQuery(packet, endpoint);
        }
        if (isUnicastQuerier) {
          for (let i = 0; i < unicastResponses.length; i++) {
            const response = unicastResponses[i];
            response.markLegacyUnicastResponse(packet.id, i === 0 ? Array.from(packet.questions.values()) : void 0);
          }
        }
        QueryResponse_1.QueryResponse.combineResponses(multicastResponses, udpPayloadSize);
        QueryResponse_1.QueryResponse.combineResponses(unicastResponses, udpPayloadSize);
        if (isUnicastQuerier && unicastResponses.length > 1) {
          unicastResponses.splice(1, unicastResponses.length - 1);
          unicastResponses[0].markTruncated();
        }
        for (const unicastResponse of unicastResponses) {
          if (!unicastResponse.hasAnswers()) {
            continue;
          }
          this.server.sendResponse(unicastResponse.asPacket(), endpoint);
          const time = Date.now() - start;
          debug("Sending response via unicast to %s (took %d ms): %s", JSON.stringify(endpoint), time, unicastResponse.asString(udpPayloadSize));
        }
        for (const multicastResponse of multicastResponses) {
          if (!multicastResponse.hasAnswers()) {
            continue;
          }
          if ((multicastResponse.containsSharedAnswer() || packet.questions.size > 1) && !isProbeQuery) {
            const time = Date.now() - start;
            this.enqueueDelayedMulticastResponse(multicastResponse.asPacket(), endpoint.interface, time);
          } else {
            let sentWithLaterPacket = false;
            for (let i = 0; i < this.delayedMulticastResponses.length; i++) {
              const delayedResponse = this.delayedMulticastResponses[i];
              if (delayedResponse.getTimeTillSent() > QueuedResponse_1.QueuedResponse.MAX_DELAY) {
                break;
              }
              if (delayedResponse.combineWithUniqueResponseIfPossible(multicastResponse, endpoint.interface)) {
                const time = Date.now() - start;
                sentWithLaterPacket = true;
                debug("Multicast response on interface %s containing unique records (took %d ms) was combined with response which is sent out later", endpoint.interface, time);
                break;
              }
            }
            if (!sentWithLaterPacket) {
              this.server.sendResponse(multicastResponse.asPacket(), endpoint.interface);
              const time = Date.now() - start;
              debug("Sending response via multicast on network %s (took %d ms): %s", endpoint.interface, time, multicastResponse.asString(udpPayloadSize));
            }
          }
        }
      }
      /**
       * @private method called by the MDNSServer when an incoming response needs to be handled
       */
      handleResponse(packet, endpoint) {
        if (this.currentProber) {
          this.currentProber.handleResponse(packet, endpoint);
        }
        for (const service of this.announcedServices.values()) {
          let conflictingRData = false;
          let ttlConflicts = 0;
          for (const record of packet.answers.values()) {
            const type = _Responder.checkRecordConflictType(service, record, endpoint);
            if (type === 1) {
              conflictingRData = true;
              break;
            } else if (type === 2) {
              ttlConflicts++;
            }
          }
          if (!conflictingRData) {
            for (const record of packet.additionals.values()) {
              const type = _Responder.checkRecordConflictType(service, record, endpoint);
              if (type === 1) {
                conflictingRData = true;
                break;
              } else if (type === 2) {
                ttlConflicts++;
              }
            }
          }
          if (conflictingRData) {
            this.republishService(service, (error) => {
              if (error) {
                console.log(`FATAL Error occurred trying to resolve conflict for service ${service.getFQDN()}! We can't recover from this!`);
                console.log(error.stack);
                process.exit(1);
              }
            }, true);
          } else if (ttlConflicts && !service.currentAnnouncer) {
            service.serviceState = "announcing";
            const announcer = new Announcer_1.Announcer(this.server, service, {
              repetitions: 1
              // we send exactly one packet to correct any ttl values in neighbouring caches
            });
            service.currentAnnouncer = announcer;
            announcer.announce().then(() => {
              service.currentAnnouncer = void 0;
              service.serviceState = "announced";
            }, (reason) => {
              service.currentAnnouncer = void 0;
              service.serviceState = "announced";
              if (reason === Announcer_1.Announcer.CANCEL_REASON) {
                return;
              }
              console.warn("When trying to resolve a ttl conflict on the network, we were unable to send our response packet: " + reason.message);
            });
          }
        }
      }
      static checkRecordConflictType(service, record, endpoint) {
        if (!service.advertisesOnInterface(endpoint.interface)) {
          return 0;
        }
        const recordName = record.getLowerCasedName();
        if (recordName === service.getLowerCasedFQDN()) {
          if (record.type === 33) {
            const srvRecord = record;
            if (srvRecord.getLowerCasedHostname() !== service.getLowerCasedHostname()) {
              debug("[%s] Noticed conflicting record on the network. SRV with hostname: %s", service.getFQDN(), srvRecord.hostname);
              return 1;
            } else if (srvRecord.port !== service.getPort()) {
              debug("[%s] Noticed conflicting record on the network. SRV with port: %s", service.getFQDN(), srvRecord.port);
              return 1;
            }
            if (srvRecord.ttl < SRVRecord_1.SRVRecord.DEFAULT_TTL / 2) {
              return 2;
            }
          } else if (record.type === 16) {
            const txtRecord = record;
            const txt = service.getTXT();
            if (txt.length !== txtRecord.txt.length) {
              debug("[%s] Noticed conflicting record on the network. TXT with differing data length", service.getFQDN());
              return 1;
            }
            for (let i = 0; i < txt.length; i++) {
              const buffer0 = txt[i];
              const buffer1 = txtRecord.txt[i];
              if (Buffer.compare(buffer0, buffer1) !== 0) {
                debug("[%s] Noticed conflicting record on the network. TXT with differing data.", service.getFQDN());
                return 1;
              }
            }
            if (txtRecord.ttl < TXTRecord_1.TXTRecord.DEFAULT_TTL / 2) {
              return 2;
            }
          }
        } else if (recordName === service.getLowerCasedHostname()) {
          if (record.type === 1) {
            const aRecord = record;
            if (!service.hasAddress(aRecord.ipAddress)) {
              debug("[%s] Noticed conflicting record on the network. A with ip address: %s", service.getFQDN(), aRecord.ipAddress);
              return 1;
            }
            if (aRecord.ttl < ARecord_1.ARecord.DEFAULT_TTL / 2) {
              return 2;
            }
          } else if (record.type === 28) {
            const aaaaRecord = record;
            if (!service.hasAddress(aaaaRecord.ipAddress)) {
              debug("[%s] Noticed conflicting record on the network. AAAA with ip address: %s", service.getFQDN(), aaaaRecord.ipAddress);
              return 1;
            }
            if (aaaaRecord.ttl < AAAARecord_1.AAAARecord.DEFAULT_TTL / 2) {
              return 2;
            }
          }
        } else if (record.type === 12) {
          const ptrRecord = record;
          if (recordName === service.getLowerCasedTypePTR()) {
            if (ptrRecord.getLowerCasedPTRName() === service.getLowerCasedFQDN() && ptrRecord.ttl < PTRRecord_1.PTRRecord.DEFAULT_TTL / 2) {
              return 2;
            }
          } else if (recordName === _Responder.SERVICE_TYPE_ENUMERATION_NAME) {
          } else {
            const subTypes = service.getLowerCasedSubtypePTRs();
            if (subTypes && subTypes.includes(recordName) && ptrRecord.getLowerCasedPTRName() === service.getLowerCasedFQDN() && ptrRecord.ttl < PTRRecord_1.PTRRecord.DEFAULT_TTL / 2) {
              return 2;
            }
          }
        }
        return 0;
      }
      enqueueDelayedMulticastResponse(packet, interfaceName, time) {
        const response = new QueuedResponse_1.QueuedResponse(packet, interfaceName);
        response.calculateRandomDelay();
        (0, sorted_array_1.sortedInsert)(this.delayedMulticastResponses, response, queuedResponseComparator);
        for (let i = 0; i < this.delayedMulticastResponses.length; i++) {
          const response0 = this.delayedMulticastResponses[i];
          for (let j = i + 1; j < this.delayedMulticastResponses.length; j++) {
            const response1 = this.delayedMulticastResponses[j];
            if (!response0.delayWouldBeInTimelyManner(response1)) {
              break;
            }
            if (response0.combineWithNextPacketIfPossible(response1)) {
              const index = this.delayedMulticastResponses.indexOf(response0);
              if (index !== -1) {
                this.delayedMulticastResponses.splice(index, 1);
              }
              i--;
              break;
            }
          }
        }
        if (!response.delayed) {
          response.scheduleResponse(() => {
            const index = this.delayedMulticastResponses.indexOf(response);
            if (index !== -1) {
              this.delayedMulticastResponses.splice(index, 1);
            }
            try {
              this.server.sendResponse(response.getPacket(), interfaceName);
              debug("Sending (delayed %dms) response via multicast on network interface %s (took %d ms): %s", Math.round(response.getTimeSinceCreation()), interfaceName, time, response.getPacket().asLoggingString());
            } catch (error) {
              if (error.name === errors_1.ERR_INTERFACE_NOT_FOUND) {
                debug("Multicast response (delayed %dms) was cancelled as the network interface %s is no longer available!", Math.round(response.getTimeSinceCreation()), interfaceName);
              } else {
                throw error;
              }
            }
          });
        }
      }
      answerQuestion(question, endpoint, knownAnswers) {
        if (question.class !== 1 && question.class !== 255) {
          return [];
        }
        const serviceResponses = [];
        let metaQueryResponse = void 0;
        if (question.type === 12 || question.type === 255 || question.type === 5) {
          const destinations = this.servicePointer.get(question.getLowerCasedName());
          if (destinations) {
            for (const data of destinations) {
              const service = this.announcedServices.get(data);
              if (service) {
                if (service.advertisesOnInterface(endpoint.interface)) {
                  const response = _Responder.answerServiceQuestion(service, question, endpoint, knownAnswers);
                  if (response.hasAnswers()) {
                    serviceResponses.push(response);
                  }
                }
              } else {
                if (!metaQueryResponse) {
                  metaQueryResponse = new QueryResponse_1.QueryResponse(knownAnswers);
                  serviceResponses.unshift(metaQueryResponse);
                }
                metaQueryResponse.addAnswer(new PTRRecord_1.PTRRecord(question.name, data));
              }
            }
            return serviceResponses;
          }
        }
        for (const service of this.announcedServices.values()) {
          if (!service.advertisesOnInterface(endpoint.interface)) {
            continue;
          }
          const response = _Responder.answerServiceQuestion(service, question, endpoint, knownAnswers);
          if (response.hasAnswers()) {
            serviceResponses.push(response);
          }
        }
        return serviceResponses;
      }
      static answerServiceQuestion(service, question, endpoint, knownAnswers) {
        const response = new QueryResponse_1.QueryResponse(knownAnswers);
        const loweredQuestionName = question.getLowerCasedName();
        const askingAny = question.type === 255 || question.type === 5;
        const addAnswer = response.addAnswer.bind(response);
        const addAdditional = response.addAdditional.bind(response);
        if (loweredQuestionName === service.getLowerCasedTypePTR()) {
          if (askingAny || question.type === 12) {
            const added = response.addAnswer(service.ptrRecord());
            if (added) {
              response.addAdditional(service.txtRecord(), service.srvRecord());
              this.addAddressRecords(service, endpoint, 1, addAdditional);
              this.addAddressRecords(service, endpoint, 28, addAdditional);
              response.addAdditional(service.serviceNSECRecord(), service.addressNSECRecord());
            }
          }
        } else if (loweredQuestionName === service.getLowerCasedFQDN()) {
          if (askingAny) {
            response.addAnswer(service.txtRecord());
            const addedSrv = response.addAnswer(service.srvRecord());
            if (addedSrv) {
              this.addAddressRecords(service, endpoint, 1, addAdditional);
              this.addAddressRecords(service, endpoint, 28, addAdditional);
              response.addAdditional(service.serviceNSECRecord(), service.addressNSECRecord());
            }
          } else if (question.type === 33) {
            const added = response.addAnswer(service.srvRecord());
            if (added) {
              this.addAddressRecords(service, endpoint, 1, addAdditional);
              this.addAddressRecords(service, endpoint, 28, addAdditional);
              response.addAdditional(service.serviceNSECRecord(true), service.addressNSECRecord());
            }
          } else if (question.type === 16) {
            response.addAnswer(service.txtRecord());
            response.addAdditional(service.serviceNSECRecord());
          }
        } else if (loweredQuestionName === service.getLowerCasedHostname() || loweredQuestionName + "local." === service.getLowerCasedHostname()) {
          if (askingAny) {
            this.addAddressRecords(service, endpoint, 1, addAnswer);
            this.addAddressRecords(service, endpoint, 28, addAnswer);
            response.addAdditional(service.addressNSECRecord());
          } else if (question.type === 1) {
            const added = this.addAddressRecords(service, endpoint, 1, addAnswer);
            if (added) {
              this.addAddressRecords(service, endpoint, 28, addAdditional);
            }
            response.addAdditional(service.addressNSECRecord());
          } else if (question.type === 28) {
            const added = this.addAddressRecords(service, endpoint, 28, addAnswer);
            if (added) {
              this.addAddressRecords(service, endpoint, 1, addAdditional);
            }
            response.addAdditional(service.addressNSECRecord());
          }
        } else if (service.getLowerCasedSubtypePTRs()) {
          if (askingAny || question.type === 12) {
            const dnsLowerSubTypes = service.getLowerCasedSubtypePTRs();
            const index = dnsLowerSubTypes.indexOf(loweredQuestionName);
            if (index !== -1) {
              const records = service.subtypePtrRecords();
              const record = records[index];
              (0, assert_1.default)(loweredQuestionName === record.name, "Question Name didn't match selected sub type ptr record!");
              const added = response.addAnswer(record);
              if (added) {
                response.addAdditional(service.txtRecord(), service.srvRecord());
                this.addAddressRecords(service, endpoint, 1, addAdditional);
                this.addAddressRecords(service, endpoint, 28, addAdditional);
                response.addAdditional(service.serviceNSECRecord(), service.addressNSECRecord());
              }
            }
          }
        }
        return response;
      }
      /**
       * This method is a helper method to reduce the complexity inside {@link answerServiceQuestion}.
       * The method calculates which A and AAAA records to be added for a given {@code endpoint} using
       * the records from the provided {@code service}.
       * It will add the records by calling the provided {@code dest} method.
       *
       * @param {CiaoService} service - service which records to be use
       * @param {EndpointInfo} endpoint - endpoint information providing the interface
       * @param {RType.A | RType.AAAA} type - defines the type of records to be added
       * @param {RecordAddMethod} dest - defines the destination which the records should be added
       * @returns true if any records got added
       */
      static addAddressRecords(service, endpoint, type, dest) {
        const endpointInterface = endpoint.interface.endsWith("/6") ? endpoint.interface.slice(0, -2) : endpoint.interface;
        if (type === 1) {
          const record = service.aRecord(endpointInterface);
          return record ? dest(record) : false;
        } else if (type === 28) {
          const record = service.aaaaRecord(endpointInterface);
          const routableRecord = service.aaaaRoutableRecord(endpointInterface);
          const ulaRecord = service.aaaaUniqueLocalRecord(endpointInterface);
          let addedAny = false;
          if (record) {
            addedAny = dest(record);
          }
          if (routableRecord) {
            const added = dest(routableRecord);
            addedAny = addedAny || added;
          }
          if (ulaRecord) {
            const added = dest(ulaRecord);
            addedAny = addedAny || added;
          }
          return addedAny;
        } else {
          assert_1.default.fail("Illegal argument!");
        }
      }
    };
    exports2.Responder = Responder;
    Responder.SERVICE_TYPE_ENUMERATION_NAME = "_services._dns-sd._udp.local.";
    Responder.INSTANCES = /* @__PURE__ */ new Map();
  }
});

// node_modules/@homebridge/ciao/lib/index.js
var require_lib = __commonJS({
  "node_modules/@homebridge/ciao/lib/index.js"(exports2) {
    "use strict";
    Object.defineProperty(exports2, "__esModule", { value: true });
    exports2.Protocol = void 0;
    exports2.getResponder = getResponder2;
    var tslib_1 = (init_tslib_es6(), __toCommonJS(tslib_es6_exports));
    require_register();
    var captured_debug_env_1 = require_captured_debug_env();
    var debug_1 = tslib_1.__importDefault(require_src());
    var prerelease_debug_1 = require_prerelease_debug();
    var version = require_package2().version;
    var prereleaseNamespaces = (0, prerelease_debug_1.prereleaseDebugNamespaces)(version, captured_debug_env_1.capturedDebugEnv, !!process.env.BCT);
    if (prereleaseNamespaces) {
      debug_1.default.enable(prereleaseNamespaces);
    }
    require_records();
    var Responder_1 = require_Responder();
    tslib_1.__exportStar(require_CiaoService(), exports2);
    tslib_1.__exportStar(require_Responder(), exports2);
    function printInitInfo() {
      const debug = (0, debug_1.default)("ciao:init");
      debug("Loading ciao v" + version + "...");
    }
    printInitInfo();
    var Protocol;
    (function(Protocol2) {
      Protocol2["TCP"] = "tcp";
      Protocol2["UDP"] = "udp";
    })(Protocol || (exports2.Protocol = Protocol = {}));
    function getResponder2(options) {
      return Responder_1.Responder.getResponder(options);
    }
    exports2.default = {
      getResponder: getResponder2
    };
  }
});

// ../../plugins/homekit-tv-remote/manifest.json
var require_manifest = __commonJS({
  "../../plugins/homekit-tv-remote/manifest.json"(exports2, module2) {
    module2.exports = {
      id: "homekit-tv-remote",
      apiVersion: 1,
      name: "HomeKit TV Remote",
      version: "0.2.4",
      author: "DevrajGajurel",
      description: "Local Apple Home TV remote with Samsung Home, volume, mute, input selection and power off.",
      permissions: ["exec"],
      ui: { label: "HomeKit TV Remote" }
    };
  }
});

// shard/television.js
var require_television = __commonJS({
  "shard/television.js"(exports2, module2) {
    "use strict";
    var { author, version } = require_manifest();
    var keys2 = /* @__PURE__ */ new Map([
      [0, "XF86AudioRewind"],
      [1, "XF86AudioForward"],
      [2, "XF86AudioNext"],
      [3, "XF86AudioPrev"],
      [4, "Up"],
      [5, "Down"],
      [6, "Left"],
      [7, "Right"],
      [8, "Return"],
      [9, "XF86Back"],
      [10, "XF86Exit"],
      [11, "XF86PlayBack"],
      [15, "XF86Home"]
    ]);
    var remoteKey2 = 16;
    var muteKey2 = 32;
    var powerKey2 = 12;
    var volumeSelector2 = 35;
    var volumeKeys2 = /* @__PURE__ */ new Map([[0, "XF86AudioRaiseVolume"], [1, "XF86AudioLowerVolume"]]);
    var sourceTypes2 = /* @__PURE__ */ new Map([[1, 0], [2, 13], [3, 14], [4, 15], [5, 16]]);
    function characteristic(iid, type, format, perms, value, props = {}) {
      return { iid, type, format, perms: perms.split(" "), ...value === void 0 ? {} : { value }, ...props };
    }
    function television2(info) {
      const name = info.displayName;
      const string = (iid, type, value, perms = "pr") => characteristic(iid, type, "string", perms, value, { maxLen: 64 });
      const sources = Array.from(sourceTypes2, ([identifier, sourceType]) => {
        const slot = identifier === 1 ? 20 : 20 + identifier * 10;
        const label = sourceType === 0 ? "TV" : "HDMI " + (sourceType - 12);
        return { iid: slot, type: "D9", characteristics: [
          string(slot + 1, "23", label),
          string(slot + 2, "E3", label, "pr pw ev"),
          characteristic(slot + 3, "E6", "uint32", "pr", identifier),
          characteristic(slot + 4, "DB", "uint8", "pr ev", sourceType === 0 ? 2 : 3),
          characteristic(slot + 5, "D6", "uint8", "pr pw ev", 1, { "valid-values": [0, 1] }),
          characteristic(slot + 6, "135", "uint8", "pr ev", 0, { "valid-values": [0, 1] }),
          characteristic(slot + 7, "134", "uint8", "pr pw ev", 0, { "valid-values": [0, 1] })
        ] };
      });
      return { accessories: [{ aid: 1, services: [
        { iid: 1, type: "3E", characteristics: [
          characteristic(2, "14", "bool", "pw"),
          string(3, "20", author),
          string(4, "21", info.model),
          string(5, "23", name),
          string(6, "30", info.username),
          string(7, "52", version)
        ] },
        { iid: 10, type: "D8", primary: true, linked: [...sources.map((source) => source.iid), 30], characteristics: [
          string(11, "23", name),
          characteristic(powerKey2, "B0", "uint8", "pr pw ev", null, { minValue: 0, maxValue: 1, minStep: 1 }),
          characteristic(13, "E7", "uint32", "pr pw ev", 1),
          string(14, "E3", name, "pr pw ev"),
          characteristic(15, "E8", "uint8", "pr ev", 0),
          characteristic(remoteKey2, "E1", "uint8", "pw", void 0, { "valid-values": [...keys2.keys()] })
        ] },
        ...sources,
        { iid: 30, type: "113", characteristics: [
          string(31, "23", "TV audio"),
          characteristic(muteKey2, "11A", "bool", "pr pw ev", false),
          characteristic(33, "B0", "uint8", "pr pw ev", 1, { "valid-values": [0, 1] }),
          characteristic(34, "E9", "uint8", "pr ev", 1, { minValue: 0, maxValue: 3, minStep: 1 }),
          characteristic(volumeSelector2, "EA", "uint8", "pw", void 0, { "valid-values": [0, 1] })
        ] }
      ] }] };
    }
    module2.exports = { keys: keys2, muteKey: muteKey2, powerKey: powerKey2, remoteKey: remoteKey2, television: television2, volumeKeys: volumeKeys2, volumeSelector: volumeSelector2, sourceTypes: sourceTypes2 };
  }
});

// shard/mute-control.js
var require_mute_control = __commonJS({
  "shard/mute-control.js"(exports2, module2) {
    "use strict";
    var { setTimeout: delay } = require("timers/promises");
    var readCommand = `/usr/bin/buxton2ctl get memory memory/org.tizen.tv-viewer/mute_status 2>/dev/null; /usr/bin/buxton2ctl get system file/private/sound/volume/MasterMuteOn 2>/dev/null; echo "OUTPUT|$(vconftool get file/private/sound/feature/SpeakerSelection 2>/dev/null | sed -n 's/.*value = \\(.*\\) (.*)$/\\1/p' | head -n 1)"`;
    function decodeMute(text) {
      const physical = /^\[memory\] memory\/org\.tizen\.tv-viewer\/mute_status = Boolean: (True|False)\s*$/m.exec(text);
      const audio = /^\[system\] file\/private\/sound\/volume\/MasterMuteOn = Int32: ([01])\s*$/m.exec(text);
      if (physical?.[1] === "True" || audio?.[1] === "1") return true;
      if (physical?.[1] === "False" || audio?.[1] === "0") return false;
      return null;
    }
    function createMuteControl2(execute, sendKey, onChange, receiver, readOutput) {
      let pending, value = null, output = null;
      let cachedOutput = null, outputCheckedAt = 0;
      function read(forceOutput = false) {
        if (!pending) {
          pending = execute(readCommand, 3e3).then(async (result) => {
            if (!result || result.exit_code !== 0 || result.timed_out) throw new Error("TV mute read failed");
            const text = String(result.stdout || "");
            const route = /^OUTPUT\|(\d+)\s*$/m.exec(text);
            output = route ? Number(route[1]) : null;
            if (output === null && (forceOutput || Date.now() - outputCheckedAt > 5e3)) {
              cachedOutput = await readOutput().catch(() => null);
              outputCheckedAt = Date.now();
            }
            if (output === null) output = cachedOutput;
            if (receiver && output === null) throw new Error("Cannot determine the active audio output");
            if (output === 2 && !receiver) throw new Error("HDMI receiver mute has no state provider");
            const state = output === 2 ? await receiver.read() : decodeMute(text);
            if (state === null) throw new Error("TV mute state unavailable");
            if (value !== state) {
              const previous = value;
              value = state;
              if (previous !== null) onChange(state);
            }
            return state;
          }).catch((error) => {
            value = null;
            throw error;
          }).finally(() => {
            pending = null;
          });
        }
        return pending;
      }
      async function set(target, authorized) {
        if (await read(true) === target) return;
        if (!authorized()) throw new Error("Remote authorization ended");
        if (output === 2) await receiver.set(target);
        else await sendKey("XF86AudioMute");
        for (let attempt = 0; attempt < 4 && authorized(); attempt++) {
          await delay(160);
          if (await read().catch(() => null) === target) return;
        }
        throw new Error("TV did not confirm the requested mute state");
      }
      return { read, set, value: () => value, output: () => output };
    }
    module2.exports = { createMuteControl: createMuteControl2 };
  }
});

// shard/sonos-mute.js
var require_sonos_mute = __commonJS({
  "shard/sonos-mute.js"(exports2, module2) {
    "use strict";
    var { isIPv4 } = require("net");
    var type = "urn:schemas-upnp-org:service:RenderingControl:1";
    function createSonosMute2(address) {
      if (!address) return null;
      if (!isIPv4(address) || !/^(10\.|192\.168\.|172\.(1[6-9]|2\d|3[01])\.)/.test(address)) {
        throw new Error("Sonos address must be a private IPv4 address");
      }
      const base = "http://" + address + ":1400";
      let checkedAt = 0;
      async function verify() {
        if (Date.now() - checkedAt < 3e5) return;
        const response = await fetch(base + "/xml/device_description.xml", {
          signal: AbortSignal.timeout(1500),
          redirect: "error"
        });
        if (!response.ok || !/<modelName>Sonos Arc<\/modelName>/i.test(await response.text())) {
          throw new Error("Configured Sonos Arc unavailable");
        }
        checkedAt = Date.now();
      }
      async function request(action, args = "") {
        await verify();
        const response = await fetch(base + "/MediaRenderer/RenderingControl/Control", {
          method: "POST",
          signal: AbortSignal.timeout(1800),
          redirect: "error",
          headers: { "Content-Type": "text/xml; charset=utf-8", SOAPACTION: '"' + type + "#" + action + '"' },
          body: '<s:Envelope xmlns:s="http://schemas.xmlsoap.org/soap/envelope/"><s:Body><u:' + action + ' xmlns:u="' + type + '"><InstanceID>0</InstanceID><Channel>Master</Channel>' + args + "</u:" + action + "></s:Body></s:Envelope>"
        });
        if (!response.ok) throw new Error("Sonos mute request failed");
        return response.text();
      }
      return {
        async read() {
          const state = /<CurrentMute>([01])<\/CurrentMute>/.exec(await request("GetMute"));
          if (!state) throw new Error("Sonos mute state unavailable");
          return state[1] === "1";
        },
        set(value) {
          return request("SetMute", "<DesiredMute>" + (value ? "1" : "0") + "</DesiredMute>");
        }
      };
    }
    module2.exports = { createSonosMute: createSonosMute2 };
  }
});

// node_modules/uqr/dist/index.cjs
var require_dist = __commonJS({
  "node_modules/uqr/dist/index.cjs"(exports2) {
    "use strict";
    var QrCodeDataType = /* @__PURE__ */ ((QrCodeDataType2) => {
      QrCodeDataType2[QrCodeDataType2["Border"] = -1] = "Border";
      QrCodeDataType2[QrCodeDataType2["Data"] = 0] = "Data";
      QrCodeDataType2[QrCodeDataType2["Function"] = 1] = "Function";
      QrCodeDataType2[QrCodeDataType2["Position"] = 2] = "Position";
      QrCodeDataType2[QrCodeDataType2["Timing"] = 3] = "Timing";
      QrCodeDataType2[QrCodeDataType2["Alignment"] = 4] = "Alignment";
      return QrCodeDataType2;
    })(QrCodeDataType || {});
    var LOW = [0, 1];
    var MEDIUM = [1, 0];
    var QUARTILE = [2, 3];
    var HIGH = [3, 2];
    var EccMap = {
      L: LOW,
      M: MEDIUM,
      Q: QUARTILE,
      H: HIGH
    };
    var NUMERIC_REGEX = /^\d*$/;
    var ALPHANUMERIC_REGEX = /^[A-Z0-9 $%*+./:-]*$/;
    var ALPHANUMERIC_CHARSET = "0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZ $%*+-./:";
    var MIN_VERSION = 1;
    var MAX_VERSION = 40;
    var PENALTY_N1 = 3;
    var PENALTY_N2 = 3;
    var PENALTY_N3 = 40;
    var PENALTY_N4 = 10;
    var ECC_CODEWORDS_PER_BLOCK = [
      // Version: (note that index 0 is for padding, and is set to an illegal value)
      // 0,  1,  2,  3,  4,  5,  6,  7,  8,  9, 10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40    Error correction level
      [-1, 7, 10, 15, 20, 26, 18, 20, 24, 30, 18, 20, 24, 26, 30, 22, 24, 28, 30, 28, 28, 28, 28, 30, 30, 26, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30],
      // Low
      [-1, 10, 16, 26, 18, 24, 16, 18, 22, 22, 26, 30, 22, 22, 24, 24, 28, 28, 26, 26, 26, 26, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28, 28],
      // Medium
      [-1, 13, 22, 18, 26, 18, 24, 18, 22, 20, 24, 28, 26, 24, 20, 30, 24, 28, 28, 26, 30, 28, 30, 30, 30, 30, 28, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30],
      // Quartile
      [-1, 17, 28, 22, 16, 22, 28, 26, 26, 24, 28, 24, 28, 22, 24, 24, 30, 28, 28, 26, 28, 30, 24, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30, 30]
      // High
    ];
    var NUM_ERROR_CORRECTION_BLOCKS = [
      // Version: (note that index 0 is for padding, and is set to an illegal value)
      // 0, 1, 2, 3, 4, 5, 6, 7, 8, 9,10, 11, 12, 13, 14, 15, 16, 17, 18, 19, 20, 21, 22, 23, 24, 25, 26, 27, 28, 29, 30, 31, 32, 33, 34, 35, 36, 37, 38, 39, 40    Error correction level
      [-1, 1, 1, 1, 1, 1, 2, 2, 2, 2, 4, 4, 4, 4, 4, 6, 6, 6, 6, 7, 8, 8, 9, 9, 10, 12, 12, 12, 13, 14, 15, 16, 17, 18, 19, 19, 20, 21, 22, 24, 25],
      // Low
      [-1, 1, 1, 1, 2, 2, 4, 4, 4, 5, 5, 5, 8, 9, 9, 10, 10, 11, 13, 14, 16, 17, 17, 18, 20, 21, 23, 25, 26, 28, 29, 31, 33, 35, 37, 38, 40, 43, 45, 47, 49],
      // Medium
      [-1, 1, 1, 2, 2, 4, 4, 6, 6, 8, 8, 8, 10, 12, 16, 12, 17, 16, 18, 21, 20, 23, 23, 25, 27, 29, 34, 34, 35, 38, 40, 43, 45, 48, 51, 53, 56, 59, 62, 65, 68],
      // Quartile
      [-1, 1, 1, 2, 4, 4, 4, 5, 6, 8, 8, 11, 11, 16, 16, 18, 16, 19, 21, 25, 25, 25, 34, 30, 32, 35, 37, 40, 42, 45, 48, 51, 54, 57, 60, 63, 66, 70, 74, 77, 81]
      // High
    ];
    var QrCode = class {
      /* -- Constructor (low level) and fields -- */
      // Creates a new QR Code with the given version number,
      // error correction level, data codeword bytes, and mask number.
      // This is a low-level API that most users should not use directly.
      // A mid-level API is the encodeSegments() function.
      constructor(version, ecc, dataCodewords, msk) {
        this.version = version;
        this.ecc = ecc;
        if (version < MIN_VERSION || version > MAX_VERSION)
          throw new RangeError("Version value out of range");
        if (msk < -1 || msk > 7)
          throw new RangeError("Mask value out of range");
        this.size = version * 4 + 17;
        const row = Array.from({ length: this.size }).fill(false);
        for (let i = 0; i < this.size; i++) {
          this.modules.push(row.slice());
          this.types.push(row.map(() => 0));
        }
        this.drawFunctionPatterns();
        const allCodewords = this.addEccAndInterleave(dataCodewords);
        this.drawCodewords(allCodewords);
        if (msk === -1) {
          let minPenalty = 1e9;
          for (let i = 0; i < 8; i++) {
            this.applyMask(i);
            this.drawFormatBits(i);
            const penalty = this.getPenaltyScore();
            if (penalty < minPenalty) {
              msk = i;
              minPenalty = penalty;
            }
            this.applyMask(i);
          }
        }
        this.mask = msk;
        this.applyMask(msk);
        this.drawFormatBits(msk);
      }
      /* -- Fields -- */
      // The width and height of this QR Code, measured in modules, between
      // 21 and 177 (inclusive). This is equal to version * 4 + 17.
      size;
      // The index of the mask pattern used in this QR Code, which is between 0 and 7 (inclusive).
      // Even if a QR Code is created with automatic masking requested (mask = -1),
      // the resulting object still has a mask value between 0 and 7.
      mask;
      // The modules of this QR Code (false = light, true = dark).
      // Immutable after constructor finishes. Accessed through getModule().
      modules = [];
      types = [];
      /* -- Accessor methods -- */
      // Returns the color of the module (pixel) at the given coordinates, which is false
      // for light or true for dark. The top left corner has the coordinates (x=0, y=0).
      // If the given coordinates are out of bounds, then false (light) is returned.
      getModule(x, y) {
        return x >= 0 && x < this.size && y >= 0 && y < this.size && this.modules[y][x];
      }
      /* -- Private helper methods for constructor: Drawing function modules -- */
      // Reads this object's version field, and draws and marks all function modules.
      drawFunctionPatterns() {
        for (let i = 0; i < this.size; i++) {
          this.setFunctionModule(6, i, i % 2 === 0, QrCodeDataType.Timing);
          this.setFunctionModule(i, 6, i % 2 === 0, QrCodeDataType.Timing);
        }
        this.drawFinderPattern(3, 3);
        this.drawFinderPattern(this.size - 4, 3);
        this.drawFinderPattern(3, this.size - 4);
        const alignPatPos = this.getAlignmentPatternPositions();
        const numAlign = alignPatPos.length;
        for (let i = 0; i < numAlign; i++) {
          for (let j = 0; j < numAlign; j++) {
            if (!(i === 0 && j === 0 || i === 0 && j === numAlign - 1 || i === numAlign - 1 && j === 0))
              this.drawAlignmentPattern(alignPatPos[i], alignPatPos[j]);
          }
        }
        this.drawFormatBits(0);
        this.drawVersion();
      }
      // Draws two copies of the format bits (with its own error correction code)
      // based on the given mask and this object's error correction level field.
      drawFormatBits(mask) {
        const data = this.ecc[1] << 3 | mask;
        let rem = data;
        for (let i = 0; i < 10; i++)
          rem = rem << 1 ^ (rem >>> 9) * 1335;
        const bits = (data << 10 | rem) ^ 21522;
        for (let i = 0; i <= 5; i++)
          this.setFunctionModule(8, i, getBit(bits, i));
        this.setFunctionModule(8, 7, getBit(bits, 6));
        this.setFunctionModule(8, 8, getBit(bits, 7));
        this.setFunctionModule(7, 8, getBit(bits, 8));
        for (let i = 9; i < 15; i++)
          this.setFunctionModule(14 - i, 8, getBit(bits, i));
        for (let i = 0; i < 8; i++)
          this.setFunctionModule(this.size - 1 - i, 8, getBit(bits, i));
        for (let i = 8; i < 15; i++)
          this.setFunctionModule(8, this.size - 15 + i, getBit(bits, i));
        this.setFunctionModule(8, this.size - 8, true);
      }
      // Draws two copies of the version bits (with its own error correction code),
      // based on this object's version field, iff 7 <= version <= 40.
      drawVersion() {
        if (this.version < 7)
          return;
        let rem = this.version;
        for (let i = 0; i < 12; i++)
          rem = rem << 1 ^ (rem >>> 11) * 7973;
        const bits = this.version << 12 | rem;
        for (let i = 0; i < 18; i++) {
          const color = getBit(bits, i);
          const a = this.size - 11 + i % 3;
          const b = Math.floor(i / 3);
          this.setFunctionModule(a, b, color);
          this.setFunctionModule(b, a, color);
        }
      }
      // Draws a 9*9 finder pattern including the border separator,
      // with the center module at (x, y). Modules can be out of bounds.
      drawFinderPattern(x, y) {
        for (let dy = -4; dy <= 4; dy++) {
          for (let dx = -4; dx <= 4; dx++) {
            const dist = Math.max(Math.abs(dx), Math.abs(dy));
            const xx = x + dx;
            const yy = y + dy;
            if (xx >= 0 && xx < this.size && yy >= 0 && yy < this.size)
              this.setFunctionModule(xx, yy, dist !== 2 && dist !== 4, QrCodeDataType.Position);
          }
        }
      }
      // Draws a 5*5 alignment pattern, with the center module
      // at (x, y). All modules must be in bounds.
      drawAlignmentPattern(x, y) {
        for (let dy = -2; dy <= 2; dy++) {
          for (let dx = -2; dx <= 2; dx++) {
            this.setFunctionModule(
              x + dx,
              y + dy,
              Math.max(Math.abs(dx), Math.abs(dy)) !== 1,
              QrCodeDataType.Alignment
            );
          }
        }
      }
      // Sets the color of a module and marks it as a function module.
      // Only used by the constructor. Coordinates must be in bounds.
      setFunctionModule(x, y, isDark, type = QrCodeDataType.Function) {
        this.modules[y][x] = isDark;
        this.types[y][x] = type;
      }
      /* -- Private helper methods for constructor: Codewords and masking -- */
      // Returns a new byte string representing the given data with the appropriate error correction
      // codewords appended to it, based on this object's version and error correction level.
      addEccAndInterleave(data) {
        const ver = this.version;
        const ecl = this.ecc;
        if (data.length !== getNumDataCodewords(ver, ecl))
          throw new RangeError("Invalid argument");
        const numBlocks = NUM_ERROR_CORRECTION_BLOCKS[ecl[0]][ver];
        const blockEccLen = ECC_CODEWORDS_PER_BLOCK[ecl[0]][ver];
        const rawCodewords = Math.floor(getNumRawDataModules(ver) / 8);
        const numShortBlocks = numBlocks - rawCodewords % numBlocks;
        const shortBlockLen = Math.floor(rawCodewords / numBlocks);
        const blocks = [];
        const rsDiv = reedSolomonComputeDivisor(blockEccLen);
        for (let i = 0, k = 0; i < numBlocks; i++) {
          const dat = data.slice(k, k + shortBlockLen - blockEccLen + (i < numShortBlocks ? 0 : 1));
          k += dat.length;
          const ecc = reedSolomonComputeRemainder(dat, rsDiv);
          if (i < numShortBlocks)
            dat.push(0);
          blocks.push(dat.concat(ecc));
        }
        const result = [];
        for (let i = 0; i < blocks[0].length; i++) {
          blocks.forEach((block, j) => {
            if (i !== shortBlockLen - blockEccLen || j >= numShortBlocks)
              result.push(block[i]);
          });
        }
        return result;
      }
      // Draws the given sequence of 8-bit codewords (data and error correction) onto the entire
      // data area of this QR Code. Function modules need to be marked off before this is called.
      drawCodewords(data) {
        if (data.length !== Math.floor(getNumRawDataModules(this.version) / 8))
          throw new RangeError("Invalid argument");
        let i = 0;
        for (let right = this.size - 1; right >= 1; right -= 2) {
          if (right === 6)
            right = 5;
          for (let vert = 0; vert < this.size; vert++) {
            for (let j = 0; j < 2; j++) {
              const x = right - j;
              const upward = (right + 1 & 2) === 0;
              const y = upward ? this.size - 1 - vert : vert;
              if (!this.types[y][x] && i < data.length * 8) {
                this.modules[y][x] = getBit(data[i >>> 3], 7 - (i & 7));
                i++;
              }
            }
          }
        }
      }
      // XORs the codeword modules in this QR Code with the given mask pattern.
      // The function modules must be marked and the codeword bits must be drawn
      // before masking. Due to the arithmetic of XOR, calling applyMask() with
      // the same mask value a second time will undo the mask. A final well-formed
      // QR Code needs exactly one (not zero, two, etc.) mask applied.
      applyMask(mask) {
        if (mask < 0 || mask > 7)
          throw new RangeError("Mask value out of range");
        for (let y = 0; y < this.size; y++) {
          for (let x = 0; x < this.size; x++) {
            let invert;
            switch (mask) {
              case 0:
                invert = (x + y) % 2 === 0;
                break;
              case 1:
                invert = y % 2 === 0;
                break;
              case 2:
                invert = x % 3 === 0;
                break;
              case 3:
                invert = (x + y) % 3 === 0;
                break;
              case 4:
                invert = (Math.floor(x / 3) + Math.floor(y / 2)) % 2 === 0;
                break;
              case 5:
                invert = x * y % 2 + x * y % 3 === 0;
                break;
              case 6:
                invert = (x * y % 2 + x * y % 3) % 2 === 0;
                break;
              case 7:
                invert = ((x + y) % 2 + x * y % 3) % 2 === 0;
                break;
              default:
                throw new Error("Unreachable");
            }
            if (!this.types[y][x] && invert)
              this.modules[y][x] = !this.modules[y][x];
          }
        }
      }
      // Calculates and returns the penalty score based on state of this QR Code's current modules.
      // This is used by the automatic mask choice algorithm to find the mask pattern that yields the lowest score.
      getPenaltyScore() {
        let result = 0;
        for (let y = 0; y < this.size; y++) {
          let runColor = false;
          let runX = 0;
          const runHistory = [0, 0, 0, 0, 0, 0, 0];
          for (let x = 0; x < this.size; x++) {
            if (this.modules[y][x] === runColor) {
              runX++;
              if (runX === 5)
                result += PENALTY_N1;
              else if (runX > 5)
                result++;
            } else {
              this.finderPenaltyAddHistory(runX, runHistory);
              if (!runColor)
                result += this.finderPenaltyCountPatterns(runHistory) * PENALTY_N3;
              runColor = this.modules[y][x];
              runX = 1;
            }
          }
          result += this.finderPenaltyTerminateAndCount(runColor, runX, runHistory) * PENALTY_N3;
        }
        for (let x = 0; x < this.size; x++) {
          let runColor = false;
          let runY = 0;
          const runHistory = [0, 0, 0, 0, 0, 0, 0];
          for (let y = 0; y < this.size; y++) {
            if (this.modules[y][x] === runColor) {
              runY++;
              if (runY === 5)
                result += PENALTY_N1;
              else if (runY > 5)
                result++;
            } else {
              this.finderPenaltyAddHistory(runY, runHistory);
              if (!runColor)
                result += this.finderPenaltyCountPatterns(runHistory) * PENALTY_N3;
              runColor = this.modules[y][x];
              runY = 1;
            }
          }
          result += this.finderPenaltyTerminateAndCount(runColor, runY, runHistory) * PENALTY_N3;
        }
        for (let y = 0; y < this.size - 1; y++) {
          for (let x = 0; x < this.size - 1; x++) {
            const color = this.modules[y][x];
            if (color === this.modules[y][x + 1] && color === this.modules[y + 1][x] && color === this.modules[y + 1][x + 1]) {
              result += PENALTY_N2;
            }
          }
        }
        let dark = 0;
        for (const row of this.modules)
          dark = row.reduce((sum, color) => sum + (color ? 1 : 0), dark);
        const total = this.size * this.size;
        const k = Math.ceil(Math.abs(dark * 20 - total * 10) / total) - 1;
        result += k * PENALTY_N4;
        return result;
      }
      /* -- Private helper functions -- */
      // Returns an ascending list of positions of alignment patterns for this version number.
      // Each position is in the range [0,177), and are used on both the x and y axes.
      // This could be implemented as lookup table of 40 variable-length lists of integers.
      getAlignmentPatternPositions() {
        if (this.version === 1) {
          return [];
        } else {
          const numAlign = Math.floor(this.version / 7) + 2;
          const step = this.version === 32 ? 26 : Math.ceil((this.version * 4 + 4) / (numAlign * 2 - 2)) * 2;
          const result = [6];
          for (let pos = this.size - 7; result.length < numAlign; pos -= step)
            result.splice(1, 0, pos);
          return result;
        }
      }
      // Can only be called immediately after a light run is added, and
      // returns either 0, 1, or 2. A helper function for getPenaltyScore().
      finderPenaltyCountPatterns(runHistory) {
        const n = runHistory[1];
        const core = n > 0 && runHistory[2] === n && runHistory[3] === n * 3 && runHistory[4] === n && runHistory[5] === n;
        return (core && runHistory[0] >= n * 4 && runHistory[6] >= n ? 1 : 0) + (core && runHistory[6] >= n * 4 && runHistory[0] >= n ? 1 : 0);
      }
      // Must be called at the end of a line (row or column) of modules. A helper function for getPenaltyScore().
      finderPenaltyTerminateAndCount(currentRunColor, currentRunLength, runHistory) {
        if (currentRunColor) {
          this.finderPenaltyAddHistory(currentRunLength, runHistory);
          currentRunLength = 0;
        }
        currentRunLength += this.size;
        this.finderPenaltyAddHistory(currentRunLength, runHistory);
        return this.finderPenaltyCountPatterns(runHistory);
      }
      // Pushes the given value to the front and drops the last value. A helper function for getPenaltyScore().
      finderPenaltyAddHistory(currentRunLength, runHistory) {
        if (runHistory[0] === 0)
          currentRunLength += this.size;
        runHistory.pop();
        runHistory.unshift(currentRunLength);
      }
    };
    function appendBits(val, len, bb) {
      if (len < 0 || len > 31 || val >>> len !== 0)
        throw new RangeError("Value out of range");
      for (let i = len - 1; i >= 0; i--)
        bb.push(val >>> i & 1);
    }
    function getBit(x, i) {
      return (x >>> i & 1) !== 0;
    }
    var QrSegment = class {
      // Creates a new QR Code segment with the given attributes and data.
      // The character count (numChars) must agree with the mode and the bit buffer length,
      // but the constraint isn't checked. The given bit buffer is cloned and stored.
      constructor(mode, numChars, bitData) {
        this.mode = mode;
        this.numChars = numChars;
        this.bitData = bitData;
        if (numChars < 0)
          throw new RangeError("Invalid argument");
        this.bitData = bitData.slice();
      }
      /* -- Methods -- */
      // Returns a new copy of the data bits of this segment.
      getData() {
        return this.bitData.slice();
      }
    };
    var MODE_NUMERIC = [1, 10, 12, 14];
    var MODE_ALPHANUMERIC = [2, 9, 11, 13];
    var MODE_BYTE = [4, 8, 16, 16];
    function numCharCountBits(mode, ver) {
      return mode[Math.floor((ver + 7) / 17) + 1];
    }
    function makeBytes(data) {
      const bb = [];
      for (const b of data)
        appendBits(b, 8, bb);
      return new QrSegment(MODE_BYTE, data.length, bb);
    }
    function makeNumeric(digits) {
      if (!isNumeric(digits))
        throw new RangeError("String contains non-numeric characters");
      const bb = [];
      for (let i = 0; i < digits.length; ) {
        const n = Math.min(digits.length - i, 3);
        appendBits(Number.parseInt(digits.substring(i, i + n), 10), n * 3 + 1, bb);
        i += n;
      }
      return new QrSegment(MODE_NUMERIC, digits.length, bb);
    }
    function makeAlphanumeric(text) {
      if (!isAlphanumeric(text))
        throw new RangeError("String contains unencodable characters in alphanumeric mode");
      const bb = [];
      let i;
      for (i = 0; i + 2 <= text.length; i += 2) {
        let temp = ALPHANUMERIC_CHARSET.indexOf(text.charAt(i)) * 45;
        temp += ALPHANUMERIC_CHARSET.indexOf(text.charAt(i + 1));
        appendBits(temp, 11, bb);
      }
      if (i < text.length)
        appendBits(ALPHANUMERIC_CHARSET.indexOf(text.charAt(i)), 6, bb);
      return new QrSegment(MODE_ALPHANUMERIC, text.length, bb);
    }
    function makeSegments(text) {
      if (text === "")
        return [];
      else if (isNumeric(text))
        return [makeNumeric(text)];
      else if (isAlphanumeric(text))
        return [makeAlphanumeric(text)];
      else
        return [makeBytes(toUtf8ByteArray(text))];
    }
    function isNumeric(text) {
      return NUMERIC_REGEX.test(text);
    }
    function isAlphanumeric(text) {
      return ALPHANUMERIC_REGEX.test(text);
    }
    function getTotalBits(segs, version) {
      let result = 0;
      for (const seg of segs) {
        const ccbits = numCharCountBits(seg.mode, version);
        if (seg.numChars >= 1 << ccbits)
          return Number.POSITIVE_INFINITY;
        result += 4 + ccbits + seg.bitData.length;
      }
      return result;
    }
    function toUtf8ByteArray(str) {
      str = encodeURI(str);
      const result = [];
      for (let i = 0; i < str.length; i++) {
        if (str.charAt(i) !== "%") {
          result.push(str.charCodeAt(i));
        } else {
          result.push(Number.parseInt(str.substring(i + 1, i + 3), 16));
          i += 2;
        }
      }
      return result;
    }
    function getNumRawDataModules(ver) {
      if (ver < MIN_VERSION || ver > MAX_VERSION)
        throw new RangeError("Version number out of range");
      let result = (16 * ver + 128) * ver + 64;
      if (ver >= 2) {
        const numAlign = Math.floor(ver / 7) + 2;
        result -= (25 * numAlign - 10) * numAlign - 55;
        if (ver >= 7)
          result -= 36;
      }
      return result;
    }
    function getNumDataCodewords(ver, ecl) {
      return Math.floor(getNumRawDataModules(ver) / 8) - ECC_CODEWORDS_PER_BLOCK[ecl[0]][ver] * NUM_ERROR_CORRECTION_BLOCKS[ecl[0]][ver];
    }
    function reedSolomonComputeDivisor(degree) {
      if (degree < 1 || degree > 255)
        throw new RangeError("Degree out of range");
      const result = [];
      for (let i = 0; i < degree - 1; i++)
        result.push(0);
      result.push(1);
      let root = 1;
      for (let i = 0; i < degree; i++) {
        for (let j = 0; j < result.length; j++) {
          result[j] = reedSolomonMultiply(result[j], root);
          if (j + 1 < result.length)
            result[j] ^= result[j + 1];
        }
        root = reedSolomonMultiply(root, 2);
      }
      return result;
    }
    function reedSolomonComputeRemainder(data, divisor) {
      const result = divisor.map((_) => 0);
      for (const b of data) {
        const factor = b ^ result.shift();
        result.push(0);
        divisor.forEach((coef, i) => result[i] ^= reedSolomonMultiply(coef, factor));
      }
      return result;
    }
    function reedSolomonMultiply(x, y) {
      if (x >>> 8 !== 0 || y >>> 8 !== 0)
        throw new RangeError("Byte out of range");
      let z = 0;
      for (let i = 7; i >= 0; i--) {
        z = z << 1 ^ (z >>> 7) * 285;
        z ^= (y >>> i & 1) * x;
      }
      return z;
    }
    function encodeSegments(segs, ecl, minVersion = 1, maxVersion = 40, mask = -1, boostEcl = true) {
      if (!(MIN_VERSION <= minVersion && minVersion <= maxVersion && maxVersion <= MAX_VERSION) || mask < -1 || mask > 7) {
        throw new RangeError("Invalid value");
      }
      let version;
      let dataUsedBits;
      for (version = minVersion; ; version++) {
        const dataCapacityBits2 = getNumDataCodewords(version, ecl) * 8;
        const usedBits = getTotalBits(segs, version);
        if (usedBits <= dataCapacityBits2) {
          dataUsedBits = usedBits;
          break;
        }
        if (version >= maxVersion)
          throw new RangeError("Data too long");
      }
      for (const newEcl of [MEDIUM, QUARTILE, HIGH]) {
        if (boostEcl && dataUsedBits <= getNumDataCodewords(version, newEcl) * 8)
          ecl = newEcl;
      }
      const bb = [];
      for (const seg of segs) {
        appendBits(seg.mode[0], 4, bb);
        appendBits(seg.numChars, numCharCountBits(seg.mode, version), bb);
        for (const b of seg.getData())
          bb.push(b);
      }
      const dataCapacityBits = getNumDataCodewords(version, ecl) * 8;
      appendBits(0, Math.min(4, dataCapacityBits - bb.length), bb);
      appendBits(0, (8 - bb.length % 8) % 8, bb);
      for (let padByte = 236; bb.length < dataCapacityBits; padByte ^= 236 ^ 17)
        appendBits(padByte, 8, bb);
      const dataCodewords = Array.from({ length: Math.ceil(bb.length / 8) }, () => 0);
      bb.forEach((b, i) => dataCodewords[i >>> 3] |= b << 7 - (i & 7));
      return new QrCode(version, ecl, dataCodewords, mask);
    }
    function encode(data, options) {
      const {
        ecc = "L",
        boostEcc = false,
        minVersion = 1,
        maxVersion = 40,
        maskPattern = -1,
        border = 1
      } = options || {};
      const segment = typeof data === "string" ? makeSegments(data) : Array.isArray(data) ? [makeBytes(data)] : void 0;
      if (!segment)
        throw new Error(`uqr only supports encoding string and binary data, but got: ${typeof data}`);
      const qr = encodeSegments(
        segment,
        EccMap[ecc],
        minVersion,
        maxVersion,
        maskPattern,
        boostEcc
      );
      const result = addBorder({
        version: qr.version,
        maskPattern: qr.mask,
        size: qr.size,
        data: qr.modules,
        types: qr.types
      }, border);
      if (options?.invert)
        result.data = result.data.map((row) => row.map((mod) => !mod));
      options?.onEncoded?.(result);
      return result;
    }
    function addBorder(input, border = 1) {
      if (!border)
        return input;
      const { size } = input;
      const newSize = size + border * 2;
      input.size = newSize;
      input.data.forEach((row) => {
        for (let i = 0; i < border; i++) {
          row.unshift(false);
          row.push(false);
        }
      });
      for (let i = 0; i < border; i++) {
        input.data.unshift(Array.from({ length: newSize }, (_) => false));
        input.data.push(Array.from({ length: newSize }, (_) => false));
      }
      const b = QrCodeDataType.Border;
      input.types.forEach((row) => {
        for (let i = 0; i < border; i++) {
          row.unshift(b);
          row.push(b);
        }
      });
      for (let i = 0; i < border; i++) {
        input.types.unshift(Array.from({ length: newSize }, (_) => b));
        input.types.push(Array.from({ length: newSize }, (_) => b));
      }
      return input;
    }
    function getDataAt(data, x, y, defaults = false) {
      if (x < 0 || y < 0 || x >= data.length || y >= data.length)
        return defaults;
      return data[y][x];
    }
    function renderUnicode(data, options = {}) {
      const {
        whiteChar = "\u2588",
        blackChar = "\u2591"
      } = options;
      const result = encode(data, options);
      return result.data.map((row) => {
        return row.map((mod) => mod ? blackChar : whiteChar).join("");
      }).join("\n");
    }
    function renderANSI(data, options = {}) {
      return renderUnicode(data, {
        ...options,
        blackChar: "\x1B[40m\u3000\x1B[0m",
        whiteChar: "\x1B[47m\u3000\x1B[0m"
      });
    }
    function renderUnicodeCompact(data, options = {}) {
      const palette = {
        WHITE_ALL: "\u2588",
        WHITE_BLACK: "\u2580",
        BLACK_WHITE: "\u2584",
        BLACK_ALL: " "
      };
      const result = encode(data, options);
      const WHITE = false;
      const BLACK = true;
      const at = (x, y) => getDataAt(result.data, x, y, true);
      const lines = [];
      let line = "";
      for (let row = 0; row < result.size; row += 2) {
        for (let col = 0; col < result.size; col++) {
          if (at(col, row) === WHITE && at(col, row + 1) === WHITE)
            line += palette.WHITE_ALL;
          else if (at(col, row) === WHITE && at(col, row + 1) === BLACK)
            line += palette.WHITE_BLACK;
          else if (at(col, row) === BLACK && at(col, row + 1) === WHITE)
            line += palette.BLACK_WHITE;
          else
            line += palette.BLACK_ALL;
        }
        lines.push(line);
        line = "";
      }
      return lines.join("\n");
    }
    function escapeAttr(value) {
      return value.replace(/&/g, "&amp;").replace(/"/g, "&quot;").replace(/</g, "&lt;").replace(/>/g, "&gt;");
    }
    function renderSVG(data, options = {}) {
      const result = encode(data, options);
      const {
        pixelSize = 10,
        whiteColor = "white",
        blackColor = "black"
      } = options;
      const height = result.size * pixelSize;
      const width = result.size * pixelSize;
      let svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${width} ${height}">`;
      const paths = [];
      for (let row = 0; row < result.size; row++) {
        for (let col = 0; col < result.size; col++) {
          const x = col * pixelSize;
          const y = row * pixelSize;
          if (result.data[row][col])
            paths.push(`M${x},${y}h${pixelSize}v${pixelSize}h-${pixelSize}z`);
        }
      }
      svg += `<rect fill="${escapeAttr(whiteColor)}" width="${width}" height="${height}"/>`;
      svg += `<path fill="${escapeAttr(blackColor)}" d="${paths.join("")}"/>`;
      svg += "</svg>";
      return svg;
    }
    exports2.QrCodeDataType = QrCodeDataType;
    exports2.encode = encode;
    exports2.renderANSI = renderANSI;
    exports2.renderSVG = renderSVG;
    exports2.renderUnicode = renderUnicode;
    exports2.renderUnicodeCompact = renderUnicodeCompact;
  }
});

// shard/qr-image.js
var require_qr_image = __commonJS({
  "shard/qr-image.js"(exports2, module2) {
    "use strict";
    var { encode } = require_dist();
    function makeQr(info) {
      const pin = Number(info.pincode.replace(/-/g, ""));
      const payload = pin + 2 ** 28 + info.category * 2 ** 31;
      const uri = "X-HM://" + payload.toString(36).toUpperCase().padStart(9, "0") + info.setupID;
      const { data, size } = encode(uri, { ecc: "M", border: 4 });
      let modules = "";
      for (const [row, columns] of data.entries()) {
        for (const [column, dark] of columns.entries()) {
          if (dark) modules += '<rect x="' + column + '" y="' + row + '" width="1" height="1"/>';
        }
      }
      return '<svg role="img" aria-label="HomeKit pairing QR code" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ' + size + " " + size + '" width="300" height="300" shape-rendering="crispEdges"><rect width="100%" height="100%" fill="white"/><g fill="black">' + modules + "</g></svg>";
    }
    module2.exports = { makeQr };
  }
});

// shard/index.js
var { randomBytes, randomInt, createHash } = require("crypto");
var { HAPServer, HAPStatus, TLVErrorCode } = require_HAPServer();
var { AccessoryInfo } = require_AccessoryInfo();
var { HAPStorage } = require_HAPStorage();
var { getResponder } = require_lib();
var { keys, muteKey, powerKey, remoteKey, television, volumeKeys, volumeSelector, sourceTypes } = require_television();
var { createMuteControl } = require_mute_control();
var { createSonosMute } = require_sonos_mute();
var invalidRequest = { httpCode: 400, status: HAPStatus.INVALID_VALUE_IN_REQUEST };
var unauthorized = { httpCode: 470, status: HAPStatus.INSUFFICIENT_PRIVILEGES };
var settingsTypes = /* @__PURE__ */ new Set(["E3", "D6", "134"]);
var powerCommand = "/usr/bin/buxton2ctl get memory memory/pm/state";
function configurable(item) {
  return item.iid === 33 || settingsTypes.has(item.type);
}
function validSetting(item, value) {
  return item.type === "E3" ? typeof value === "string" && value.trim().length > 0 && Buffer.byteLength(value, "utf8") <= item.maxLen && !/[\x00-\x1f\x7f-\x9f]/.test(value) : value === 0 || value === 1;
}
function pairingIdValid(id) {
  return typeof id === "string" && /^[a-zA-Z0-9:-]{1,64}$/.test(id);
}
module.exports = function(ctx, {
  listenHost = "0.0.0.0",
  advertise = true,
  accessoryName = "Samsung TV",
  vetroPort = Number(process.env.VETRO_PORT) || 8099,
  receiver = createSonosMute(ctx.config.get().sonosAddress)
} = {}) {
  let info, server, responder, service;
  let state = "stopped", error = null, port = null;
  let running = false, sending = false, closing, muteTimer;
  let power = null, powerRead, powerTimer;
  const volume = { up: 0, down: 0, failed: 0 };
  const writes = { mute: 0, muteFailed: 0, source: 0, sourceFailed: 0, powerOff: 0, powerFailed: 0 };
  const muteSubscribers = /* @__PURE__ */ new Set();
  const powerSubscribers = /* @__PURE__ */ new Set();
  const mute = createMuteControl(ctx.execute, sendVetroKey, (value) => {
    if (running && server) server.sendEventNotifications(1, muteKey, value);
  }, receiver, async () => {
    const selection = (await vetroRequest("/dock", null, 4e3)).audioOutput?.selection;
    return Number.isInteger(selection) ? selection : null;
  });
  async function vetroRequest(route, body, timeout) {
    const remote = await fetch("http://127.0.0.1:" + vetroPort + route, {
      ...body ? { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify(body) } : {},
      signal: AbortSignal.timeout(timeout),
      redirect: "error"
    });
    if (!remote.ok) throw new Error("Vetro request failed");
    return remote.json();
  }
  async function sendVetroKey(key) {
    if ((await vetroRequest("/control", { key }, 3e3)).ok !== true) throw new Error("Key dispatch failed");
  }
  function readPower() {
    if (powerRead) return powerRead;
    powerRead = Promise.resolve().then(() => ctx.execute(powerCommand, 3e3)).then((result) => {
      const match = result?.exit_code === 0 && !result.timed_out && /^\[memory\] memory\/pm\/state = Int32: ([1-5])\s*$/m.exec(result.stdout || "");
      if (!match) throw new Error("TV power state is unavailable");
      const value = Number(match[1]) <= 2 ? 1 : 0;
      if (running && value !== power) {
        power = value;
        server.sendEventNotifications(1, powerKey, value);
      }
      return value;
    }).finally(() => {
      powerRead = null;
    });
    return powerRead;
  }
  function refreshPower() {
    if (running && !sending) readPower().catch(() => {
    });
  }
  function powerSubscription(connection, subscribed) {
    if (subscribed) powerSubscribers.add(connection);
    else powerSubscribers.delete(connection);
    if (powerSubscribers.size && !powerTimer) {
      powerTimer = setInterval(refreshPower, 1e3);
      refreshPower();
    } else if (!powerSubscribers.size && powerTimer) {
      clearInterval(powerTimer);
      powerTimer = null;
    }
  }
  async function readSource() {
    const current = (await vetroRequest("/inputs", null, 5500)).currentSourceType;
    for (const [identifier, sourceType] of sourceTypes) {
      if (sourceType === current) return identifier;
    }
    throw new Error("Current source is unavailable");
  }
  async function setSource(identifier) {
    const sourceType = sourceTypes.get(identifier);
    const result = await vetroRequest("/inputs", { sourceType }, 8500);
    if (result.ok !== true || result.sourceType !== sourceType) throw new Error("Source change was not confirmed");
    if (running && server) server.sendEventNotifications(1, 13, identifier);
  }
  function refreshMute() {
    if (running && !sending) mute.read().catch(() => {
    });
  }
  function muteSubscription(connection, subscribed) {
    if (subscribed) muteSubscribers.add(connection);
    else muteSubscribers.delete(connection);
    if (muteSubscribers.size && !muteTimer) {
      muteTimer = setInterval(refreshMute, 2e3);
      refreshMute();
    } else if (!muteSubscribers.size && muteTimer) {
      clearInterval(muteTimer);
      muteTimer = null;
    }
  }
  function txt() {
    const hash = createHash("sha512").update(info.setupID + info.username).digest();
    return {
      "c#": info.getConfigVersion(),
      ff: 0,
      id: info.username,
      md: info.model,
      pv: "1.1",
      "s#": 1,
      sf: info.paired() ? 0 : 1,
      ci: 31,
      sh: hash.subarray(0, 4).toString("base64")
    };
  }
  function stop() {
    running = false;
    clearInterval(muteTimer);
    muteTimer = null;
    muteSubscribers.clear();
    clearInterval(powerTimer);
    powerTimer = null;
    powerSubscribers.clear();
    if (server) {
      server.destroy();
      server = null;
    }
    if (responder) {
      closing = responder.shutdown().catch(() => {
      });
      responder = null;
      service = null;
    }
    port = null;
    if (state !== "error") state = "stopped";
    return closing;
  }
  function fail(failure) {
    error = failure.code || "HomeKit startup or storage failed";
    state = "error";
    stop();
  }
  function authenticated(connection) {
    return running && connection.isAuthenticated() && info.isPaired(connection.username);
  }
  function installPairingHandlers() {
    function persist(callback, initial = false) {
      try {
        info.save();
      } catch (failure) {
        fail(failure);
        return callback(initial ? failure : TLVErrorCode.UNAVAILABLE);
      }
      if (service) service.updateTxt(txt());
      return initial ? callback() : callback(0);
    }
    server.on("identify", (callback) => callback());
    server.on("pair", (id, publicKey, callback) => {
      if (!running || info.paired() || !pairingIdValid(id) || publicKey.length !== 32) {
        return callback(new Error("Pairing unavailable"));
      }
      info.addPairedClient(id, publicKey, 1);
      persist(callback, true);
    });
    server.on("add-pairing", (connection, id, publicKey, permission, callback) => {
      if (!authenticated(connection) || !info.hasAdminPermissions(connection.username)) {
        return callback(TLVErrorCode.AUTHENTICATION);
      }
      if (!pairingIdValid(id) || publicKey.length !== 32 || ![0, 1].includes(permission)) {
        return callback(TLVErrorCode.UNKNOWN);
      }
      const existing = info.getClientPublicKey(id);
      if (existing && (!existing.equals(publicKey) || permission === 0 && info.hasAdminPermissions(id) && info.pairedAdminClients === 1)) {
        return callback(TLVErrorCode.UNKNOWN);
      }
      if (existing) info.updatePermission(id, permission);
      else info.addPairedClient(id, publicKey, permission);
      persist(callback);
    });
    server.on("remove-pairing", (connection, id, callback) => {
      if (!authenticated(connection) || !info.hasAdminPermissions(connection.username)) {
        return callback(TLVErrorCode.AUTHENTICATION);
      }
      if (!pairingIdValid(id)) return callback(TLVErrorCode.UNKNOWN);
      info.removePairedClient(connection, id);
      persist(callback);
    });
    server.on("list-pairings", (connection, callback) => {
      if (!authenticated(connection) || !info.hasAdminPermissions(connection.username)) {
        return callback(TLVErrorCode.AUTHENTICATION);
      }
      callback(0, info.listPairings());
    });
  }
  function installAccessoryHandlers(database) {
    const characteristics = new Map(database.accessories[0].services.flatMap((service2) => service2.characteristics.map((item) => [item.iid, item])));
    const settings = ctx.config.get().homekitSettings || {};
    for (const item of characteristics.values()) {
      if (!configurable(item) || !validSetting(item, settings[item.iid])) continue;
      item.value = settings[item.iid];
      if (item.type === "134") characteristics.get(item.iid - 1).value = item.value;
    }
    server.on("connection-closed", (connection) => {
      muteSubscription(connection, false);
      powerSubscription(connection, false);
    });
    server.on("accessories", (connection, callback) => {
      if (!authenticated(connection)) return callback(unauthorized);
      const muteCharacteristic = characteristics.get(muteKey);
      const activeSource = characteristics.get(13);
      const activePower = characteristics.get(powerKey);
      Promise.all([
        mute.read().then((value) => {
          muteCharacteristic.value = value;
        }, () => {
        }),
        readSource().then((value) => {
          activeSource.value = value;
        }, () => {
        }),
        readPower().catch(() => {
        })
      ]).then(() => {
        activePower.value = power;
        callback(void 0, database);
      });
    });
    server.on("get-characteristics", (connection, request, callback) => {
      if (!authenticated(connection)) return callback(unauthorized);
      if (request.ids.length > 32) return callback(invalidRequest);
      const reads = request.ids.map(async ({ aid, iid }) => {
        const item = aid === 1 && characteristics.get(iid);
        const response = { aid, iid };
        if (!item) return { ...response, status: HAPStatus.RESOURCE_DOES_NOT_EXIST };
        if (!item.perms.includes("pr")) return { ...response, status: HAPStatus.WRITE_ONLY_CHARACTERISTIC };
        try {
          if (iid === powerKey) response.value = await readPower();
          else response.value = iid === muteKey ? await mute.read() : iid === 13 ? await readSource() : item.value;
        } catch {
          return { ...response, status: HAPStatus.SERVICE_COMMUNICATION_FAILURE };
        }
        if (request.includeType) response.type = item.type;
        if (request.includePerms) response.perms = item.perms;
        if (request.includeEvent) response.ev = connection.hasEventNotifications(aid, iid);
        if (request.includeMeta) {
          for (const key of ["format", "minValue", "maxValue", "minStep", "maxLen", "valid-values"]) {
            if (key in item) response[key] = item[key];
          }
        }
        return response;
      });
      Promise.all(reads).then((results) => callback(void 0, { characteristics: results }), () => callback(invalidRequest));
    });
    server.on("set-characteristics", (connection, request, callback) => {
      if (!authenticated(connection)) return callback(unauthorized);
      const writes2 = request && request.characteristics;
      if (!Array.isArray(writes2) || !writes2.length || writes2.length > 32 || writes2.some((write) => !write || !Number.isInteger(write.aid) || !Number.isInteger(write.iid))) {
        return callback(invalidRequest);
      }
      const seen = new Set(writes2.map(({ aid, iid }) => aid + "." + iid));
      if (seen.size !== writes2.length) return callback(invalidRequest);
      Promise.all(writes2.map(async ({ aid, iid, ev, value, r }) => {
        const response = { aid, iid, status: HAPStatus.SUCCESS };
        const item = aid === 1 && characteristics.get(iid);
        if (!item) return { ...response, status: HAPStatus.RESOURCE_DOES_NOT_EXIST };
        let confirmedPower;
        if (ev !== void 0 && (typeof ev !== "boolean" || !item.perms.includes("ev"))) {
          return { ...response, status: HAPStatus.NOTIFICATION_NOT_SUPPORTED };
        }
        if (value !== void 0) {
          if (!item.perms.includes("pw")) return { ...response, status: HAPStatus.READ_ONLY_CHARACTERISTIC };
          if (configurable(item)) {
            if (!validSetting(item, value)) return { ...response, status: HAPStatus.INVALID_VALUE_IN_REQUEST };
            try {
              ctx.config.set({ ...ctx.config.get(), homekitSettings: { ...settings, [iid]: value } });
            } catch {
              return { ...response, status: HAPStatus.SERVICE_COMMUNICATION_FAILURE };
            }
            settings[iid] = value;
            item.value = value;
            server.sendEventNotifications(aid, iid, value, connection);
            if (item.type === "134") {
              const visible = characteristics.get(iid - 1);
              visible.value = value;
              server.sendEventNotifications(aid, visible.iid, value);
            }
            if (r === true) response.value = value;
          } else {
            if (iid === 2 && value === true) return response;
            const isVolume = iid === volumeSelector;
            const isMute = iid === muteKey;
            const isSource = iid === 13;
            const isPower = iid === powerKey;
            if (iid !== remoteKey && !isVolume && !isMute && !isSource && !isPower) {
              return { ...response, status: HAPStatus.NOT_ALLOWED_IN_CURRENT_STATE };
            }
            const key = (isVolume ? volumeKeys : keys).get(value);
            const valid = isMute ? [true, false, 0, 1].includes(value) : isSource ? sourceTypes.has(value) : isPower ? value === 0 || value === 1 : Boolean(key);
            if (!valid) {
              return { ...response, status: HAPStatus.INVALID_VALUE_IN_REQUEST };
            }
            if (sending) return { ...response, status: HAPStatus.RESOURCE_BUSY };
            sending = true;
            try {
              if (isMute) {
                writes2.mute++;
                await mute.set(Boolean(value), () => authenticated(connection));
              } else if (isSource) {
                writes2.source++;
                await setSource(value);
              } else if (isPower && value === 1) {
                confirmedPower = await readPower();
              } else if (isPower) {
                writes2.powerOff++;
                await sendVetroKey("XF86PowerOff");
              } else if (isVolume || key === "XF86Home") {
                await sendVetroKey(key);
                if (isVolume) volume[value === 0 ? "up" : "down"]++;
              } else {
                const result = await ctx.execute("/usr/bin/input_keyevent " + key, 3e3);
                if (!result || result.exit_code !== 0 || result.timed_out) throw new Error("Key dispatch failed");
              }
            } catch {
              if (isVolume) volume.failed++;
              if (isMute) writes2.muteFailed++;
              if (isSource) writes2.sourceFailed++;
              if (isPower) writes2.powerFailed++;
              return { ...response, status: HAPStatus.SERVICE_COMMUNICATION_FAILURE };
            } finally {
              sending = false;
            }
            if (r === true) response.value = confirmedPower ?? (isMute ? Boolean(value) : value);
          }
        }
        if (ev === true) connection.enableEventNotifications(aid, iid);
        if (ev === false) connection.disableEventNotifications(aid, iid);
        if (iid === muteKey && ev !== void 0) muteSubscription(connection, ev);
        if (iid === powerKey && ev !== void 0) powerSubscription(connection, ev);
        if (confirmedPower !== void 0) server?.sendEventNotifications(aid, iid, confirmedPower);
        return response;
      })).then((results) => callback(void 0, { characteristics: results }), () => callback(invalidRequest));
    });
    server.on("request-resource", (_request, callback) => callback({ httpCode: 404, status: HAPStatus.RESOURCE_DOES_NOT_EXIST }));
  }
  function start() {
    state = "starting";
    HAPStorage.storage = () => ({
      getItem: (key) => ctx.config.get()[key],
      setItemSync: (key, value) => ctx.config.set({ ...ctx.config.get(), [key]: value })
    });
    let username = ctx.config.get().username;
    if (!username) {
      const identifier = randomBytes(6);
      identifier[0] = identifier[0] & 252 | 2;
      username = identifier.toString("hex").match(/../g).join(":").toUpperCase();
      ctx.config.set({ ...ctx.config.get(), username });
    }
    info = AccessoryInfo.load(username) || AccessoryInfo.create(username);
    info.pairedClients = Object.assign(/* @__PURE__ */ Object.create(null), info.pairedClients);
    info.displayName = accessoryName;
    info.model = "Samsung TV Remote (community Shard)";
    info.category = 31;
    if (!info.setupID) info.setupID = randomInt(36 ** 4).toString(36).toUpperCase().padStart(4, "0");
    if (!/^\d{3}-\d{2}-\d{3}$/.test(info.pincode || "")) {
      let digits;
      do {
        digits = randomInt(1e8).toString().padStart(8, "0");
      } while (/^(\d)\1{7}$/.test(digits) || ["12345678", "87654321"].includes(digits));
      info.pincode = digits.replace(/^(\d{3})(\d{2})(\d{3})$/, "$1-$2-$3");
    }
    const database = television(info);
    info.checkForCurrentConfigurationNumberIncrement(database.accessories, false);
    info.save();
    server = new HAPServer(info);
    server.httpServer.tcpServer.on("error", fail);
    installPairingHandlers();
    installAccessoryHandlers(database);
    server.on("listening", (listeningPort) => {
      port = listeningPort;
      running = true;
      refreshMute();
      refreshPower();
      if (!advertise) {
        state = "listening";
        return;
      }
      try {
        responder = getResponder({ disableIpv6: true });
        service = responder.createService({
          name: info.displayName,
          type: "hap",
          port,
          txt: txt(),
          disabledIpv6: true
        });
        service.advertise().then(() => {
          if (running) state = "advertising";
        }, (failure) => {
          if (running) fail(failure);
        });
      } catch (failure) {
        fail(failure);
      }
    });
    server.listen(0, listenHost);
  }
  function status() {
    return {
      state,
      port,
      error,
      name: info?.displayName,
      paired: Boolean(info?.paired()),
      power: power === null ? null : power === 1 ? "on" : "standby",
      volume: { ...volume },
      muted: mute.value(),
      audioOutput: mute.output(),
      writes: { ...writes }
    };
  }
  function pairingInfo() {
    return running && !info.paired() && (state === "advertising" || !advertise) ? info : null;
  }
  return { start, stop, status, pairingInfo };
};
module.exports.makeQr = require_qr_image().makeQr;
/*! Bundled license information:

fast-srp-hap/jsbn/jsbn.js:
  (*! Fix to be compatible with node >0.12.7 Buffer.js *)

@noble/ciphers/utils.js:
  (*! noble-ciphers - MIT License (c) 2023 Paul Miller (paulmillr.com) *)
*/

/*
@homebridge/ciao 1.3.12 (MIT)

MIT License

Copyright (c) 2020 Andreas Bauer

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.


--------------------

@noble/ciphers 1.3.0 (MIT)

The MIT License (MIT)

Copyright (c) 2022 Paul Miller (https://paulmillr.com)
Copyright (c) 2016 Thomas Pornin <pornin@bolet.org>

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the “Software”), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in
all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED “AS IS”, WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN
THE SOFTWARE.

--------------------

buffer-from 1.1.2 (MIT)

MIT License

Copyright (c) 2016, 2018 Linus Unnebäck

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.


--------------------

debug 4.4.3 (MIT)

(The MIT License)

Copyright (c) 2014-2017 TJ Holowaychuk <tj@vision-media.ca>
Copyright (c) 2018-2021 Josh Junon

Permission is hereby granted, free of charge, to any person obtaining a copy of this software
and associated documentation files (the 'Software'), to deal in the Software without restriction,
including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense,
and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so,
subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial
portions of the Software.

THE SOFTWARE IS PROVIDED 'AS IS', WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT
LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT.
IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY,
WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE
SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.



--------------------

fast-deep-equal 3.1.3 (MIT)

MIT License

Copyright (c) 2017 Evgeny Poberezkin

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.


--------------------

fast-srp-hap 2.0.5 (MIT)


Copyright (c) 2015 Zarmack Tanen
Copyright (c) 2012-2013 Jed Parsons

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.



--------------------

futoin-hkdf 1.5.3 (Apache-2.0)


                                 Apache License
                           Version 2.0, January 2004
                        http://www.apache.org/licenses/

   TERMS AND CONDITIONS FOR USE, REPRODUCTION, AND DISTRIBUTION

   1. Definitions.

      "License" shall mean the terms and conditions for use, reproduction,
      and distribution as defined by Sections 1 through 9 of this document.

      "Licensor" shall mean the copyright owner or entity authorized by
      the copyright owner that is granting the License.

      "Legal Entity" shall mean the union of the acting entity and all
      other entities that control, are controlled by, or are under common
      control with that entity. For the purposes of this definition,
      "control" means (i) the power, direct or indirect, to cause the
      direction or management of such entity, whether by contract or
      otherwise, or (ii) ownership of fifty percent (50%) or more of the
      outstanding shares, or (iii) beneficial ownership of such entity.

      "You" (or "Your") shall mean an individual or Legal Entity
      exercising permissions granted by this License.

      "Source" form shall mean the preferred form for making modifications,
      including but not limited to software source code, documentation
      source, and configuration files.

      "Object" form shall mean any form resulting from mechanical
      transformation or translation of a Source form, including but
      not limited to compiled object code, generated documentation,
      and conversions to other media types.

      "Work" shall mean the work of authorship, whether in Source or
      Object form, made available under the License, as indicated by a
      copyright notice that is included in or attached to the work
      (an example is provided in the Appendix below).

      "Derivative Works" shall mean any work, whether in Source or Object
      form, that is based on (or derived from) the Work and for which the
      editorial revisions, annotations, elaborations, or other modifications
      represent, as a whole, an original work of authorship. For the purposes
      of this License, Derivative Works shall not include works that remain
      separable from, or merely link (or bind by name) to the interfaces of,
      the Work and Derivative Works thereof.

      "Contribution" shall mean any work of authorship, including
      the original version of the Work and any modifications or additions
      to that Work or Derivative Works thereof, that is intentionally
      submitted to Licensor for inclusion in the Work by the copyright owner
      or by an individual or Legal Entity authorized to submit on behalf of
      the copyright owner. For the purposes of this definition, "submitted"
      means any form of electronic, verbal, or written communication sent
      to the Licensor or its representatives, including but not limited to
      communication on electronic mailing lists, source code control systems,
      and issue tracking systems that are managed by, or on behalf of, the
      Licensor for the purpose of discussing and improving the Work, but
      excluding communication that is conspicuously marked or otherwise
      designated in writing by the copyright owner as "Not a Contribution."

      "Contributor" shall mean Licensor and any individual or Legal Entity
      on behalf of whom a Contribution has been received by Licensor and
      subsequently incorporated within the Work.

   2. Grant of Copyright License. Subject to the terms and conditions of
      this License, each Contributor hereby grants to You a perpetual,
      worldwide, non-exclusive, no-charge, royalty-free, irrevocable
      copyright license to reproduce, prepare Derivative Works of,
      publicly display, publicly perform, sublicense, and distribute the
      Work and such Derivative Works in Source or Object form.

   3. Grant of Patent License. Subject to the terms and conditions of
      this License, each Contributor hereby grants to You a perpetual,
      worldwide, non-exclusive, no-charge, royalty-free, irrevocable
      (except as stated in this section) patent license to make, have made,
      use, offer to sell, sell, import, and otherwise transfer the Work,
      where such license applies only to those patent claims licensable
      by such Contributor that are necessarily infringed by their
      Contribution(s) alone or by combination of their Contribution(s)
      with the Work to which such Contribution(s) was submitted. If You
      institute patent litigation against any entity (including a
      cross-claim or counterclaim in a lawsuit) alleging that the Work
      or a Contribution incorporated within the Work constitutes direct
      or contributory patent infringement, then any patent licenses
      granted to You under this License for that Work shall terminate
      as of the date such litigation is filed.

   4. Redistribution. You may reproduce and distribute copies of the
      Work or Derivative Works thereof in any medium, with or without
      modifications, and in Source or Object form, provided that You
      meet the following conditions:

      (a) You must give any other recipients of the Work or
          Derivative Works a copy of this License; and

      (b) You must cause any modified files to carry prominent notices
          stating that You changed the files; and

      (c) You must retain, in the Source form of any Derivative Works
          that You distribute, all copyright, patent, trademark, and
          attribution notices from the Source form of the Work,
          excluding those notices that do not pertain to any part of
          the Derivative Works; and

      (d) If the Work includes a "NOTICE" text file as part of its
          distribution, then any Derivative Works that You distribute must
          include a readable copy of the attribution notices contained
          within such NOTICE file, excluding those notices that do not
          pertain to any part of the Derivative Works, in at least one
          of the following places: within a NOTICE text file distributed
          as part of the Derivative Works; within the Source form or
          documentation, if provided along with the Derivative Works; or,
          within a display generated by the Derivative Works, if and
          wherever such third-party notices normally appear. The contents
          of the NOTICE file are for informational purposes only and
          do not modify the License. You may add Your own attribution
          notices within Derivative Works that You distribute, alongside
          or as an addendum to the NOTICE text from the Work, provided
          that such additional attribution notices cannot be construed
          as modifying the License.

      You may add Your own copyright statement to Your modifications and
      may provide additional or different license terms and conditions
      for use, reproduction, or distribution of Your modifications, or
      for any such Derivative Works as a whole, provided Your use,
      reproduction, and distribution of the Work otherwise complies with
      the conditions stated in this License.

   5. Submission of Contributions. Unless You explicitly state otherwise,
      any Contribution intentionally submitted for inclusion in the Work
      by You to the Licensor shall be under the terms and conditions of
      this License, without any additional terms or conditions.
      Notwithstanding the above, nothing herein shall supersede or modify
      the terms of any separate license agreement you may have executed
      with Licensor regarding such Contributions.

   6. Trademarks. This License does not grant permission to use the trade
      names, trademarks, service marks, or product names of the Licensor,
      except as required for reasonable and customary use in describing the
      origin of the Work and reproducing the content of the NOTICE file.

   7. Disclaimer of Warranty. Unless required by applicable law or
      agreed to in writing, Licensor provides the Work (and each
      Contributor provides its Contributions) on an "AS IS" BASIS,
      WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or
      implied, including, without limitation, any warranties or conditions
      of TITLE, NON-INFRINGEMENT, MERCHANTABILITY, or FITNESS FOR A
      PARTICULAR PURPOSE. You are solely responsible for determining the
      appropriateness of using or redistributing the Work and assume any
      risks associated with Your exercise of permissions under this License.

   8. Limitation of Liability. In no event and under no legal theory,
      whether in tort (including negligence), contract, or otherwise,
      unless required by applicable law (such as deliberate and grossly
      negligent acts) or agreed to in writing, shall any Contributor be
      liable to You for damages, including any direct, indirect, special,
      incidental, or consequential damages of any character arising as a
      result of this License or out of the use or inability to use the
      Work (including but not limited to damages for loss of goodwill,
      work stoppage, computer failure or malfunction, or any and all
      other commercial damages or losses), even if such Contributor
      has been advised of the possibility of such damages.

   9. Accepting Warranty or Additional Liability. While redistributing
      the Work or Derivative Works thereof, You may choose to offer,
      and charge a fee for, acceptance of support, warranty, indemnity,
      or other liability obligations and/or rights consistent with this
      License. However, in accepting such obligations, You may act only
      on Your own behalf and on Your sole responsibility, not on behalf
      of any other Contributor, and only if You agree to indemnify,
      defend, and hold each Contributor harmless for any liability
      incurred by, or claims asserted against, such Contributor by reason
      of your accepting any such warranty or additional liability.

   END OF TERMS AND CONDITIONS

   APPENDIX: How to apply the Apache License to your work.

      To apply the Apache License to your work, attach the following
      boilerplate notice, with the fields enclosed by brackets "[]"
      replaced with your own identifying information. (Don't include
      the brackets!)  The text should be enclosed in the appropriate
      comment syntax for the file format. We also recommend that a
      file or class name and description of purpose be included on the
      same "printed page" as the copyright notice for easier
      identification within third-party archives.

   Copyright [yyyy] [name of copyright owner]

   Licensed under the Apache License, Version 2.0 (the "License");
   you may not use this file except in compliance with the License.
   You may obtain a copy of the License at

       http://www.apache.org/licenses/LICENSE-2.0

   Unless required by applicable law or agreed to in writing, software
   distributed under the License is distributed on an "AS IS" BASIS,
   WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or implied.
   See the License for the specific language governing permissions and
   limitations under the License.


--------------------

hap-nodejs 0.14.3 (Apache-2.0)

                                 Apache License
                           Version 2.0, January 2004
                        http://www.apache.org/licenses/

   TERMS AND CONDITIONS FOR USE, REPRODUCTION, AND DISTRIBUTION

   1. Definitions.

      "License" shall mean the terms and conditions for use, reproduction,
      and distribution as defined by Sections 1 through 9 of this document.

      "Licensor" shall mean the copyright owner or entity authorized by
      the copyright owner that is granting the License.

      "Legal Entity" shall mean the union of the acting entity and all
      other entities that control, are controlled by, or are under common
      control with that entity. For the purposes of this definition,
      "control" means (i) the power, direct or indirect, to cause the
      direction or management of such entity, whether by contract or
      otherwise, or (ii) ownership of fifty percent (50%) or more of the
      outstanding shares, or (iii) beneficial ownership of such entity.

      "You" (or "Your") shall mean an individual or Legal Entity
      exercising permissions granted by this License.

      "Source" form shall mean the preferred form for making modifications,
      including but not limited to software source code, documentation
      source, and configuration files.

      "Object" form shall mean any form resulting from mechanical
      transformation or translation of a Source form, including but
      not limited to compiled object code, generated documentation,
      and conversions to other media types.

      "Work" shall mean the work of authorship, whether in Source or
      Object form, made available under the License, as indicated by a
      copyright notice that is included in or attached to the work
      (an example is provided in the Appendix below).

      "Derivative Works" shall mean any work, whether in Source or Object
      form, that is based on (or derived from) the Work and for which the
      editorial revisions, annotations, elaborations, or other modifications
      represent, as a whole, an original work of authorship. For the purposes
      of this License, Derivative Works shall not include works that remain
      separable from, or merely link (or bind by name) to the interfaces of,
      the Work and Derivative Works thereof.

      "Contribution" shall mean any work of authorship, including
      the original version of the Work and any modifications or additions
      to that Work or Derivative Works thereof, that is intentionally
      submitted to Licensor for inclusion in the Work by the copyright owner
      or by an individual or Legal Entity authorized to submit on behalf of
      the copyright owner. For the purposes of this definition, "submitted"
      means any form of electronic, verbal, or written communication sent
      to the Licensor or its representatives, including but not limited to
      communication on electronic mailing lists, source code control systems,
      and issue tracking systems that are managed by, or on behalf of, the
      Licensor for the purpose of discussing and improving the Work, but
      excluding communication that is conspicuously marked or otherwise
      designated in writing by the copyright owner as "Not a Contribution."

      "Contributor" shall mean Licensor and any individual or Legal Entity
      on behalf of whom a Contribution has been received by Licensor and
      subsequently incorporated within the Work.

   2. Grant of Copyright License. Subject to the terms and conditions of
      this License, each Contributor hereby grants to You a perpetual,
      worldwide, non-exclusive, no-charge, royalty-free, irrevocable
      copyright license to reproduce, prepare Derivative Works of,
      publicly display, publicly perform, sublicense, and distribute the
      Work and such Derivative Works in Source or Object form.

   3. Grant of Patent License. Subject to the terms and conditions of
      this License, each Contributor hereby grants to You a perpetual,
      worldwide, non-exclusive, no-charge, royalty-free, irrevocable
      (except as stated in this section) patent license to make, have made,
      use, offer to sell, sell, import, and otherwise transfer the Work,
      where such license applies only to those patent claims licensable
      by such Contributor that are necessarily infringed by their
      Contribution(s) alone or by combination of their Contribution(s)
      with the Work to which such Contribution(s) was submitted. If You
      institute patent litigation against any entity (including a
      cross-claim or counterclaim in a lawsuit) alleging that the Work
      or a Contribution incorporated within the Work constitutes direct
      or contributory patent infringement, then any patent licenses
      granted to You under this License for that Work shall terminate
      as of the date such litigation is filed.

   4. Redistribution. You may reproduce and distribute copies of the
      Work or Derivative Works thereof in any medium, with or without
      modifications, and in Source or Object form, provided that You
      meet the following conditions:

      (a) You must give any other recipients of the Work or
          Derivative Works a copy of this License; and

      (b) You must cause any modified files to carry prominent notices
          stating that You changed the files; and

      (c) You must retain, in the Source form of any Derivative Works
          that You distribute, all copyright, patent, trademark, and
          attribution notices from the Source form of the Work,
          excluding those notices that do not pertain to any part of
          the Derivative Works; and

      (d) If the Work includes a "NOTICE" text file as part of its
          distribution, then any Derivative Works that You distribute must
          include a readable copy of the attribution notices contained
          within such NOTICE file, excluding those notices that do not
          pertain to any part of the Derivative Works, in at least one
          of the following places: within a NOTICE text file distributed
          as part of the Derivative Works; within the Source form or
          documentation, if provided along with the Derivative Works; or,
          within a display generated by the Derivative Works, if and
          wherever such third-party notices normally appear. The contents
          of the NOTICE file are for informational purposes only and
          do not modify the License. You may add Your own attribution
          notices within Derivative Works that You distribute, alongside
          or as an addendum to the NOTICE text from the Work, provided
          that such additional attribution notices cannot be construed
          as modifying the License.

      You may add Your own copyright statement to Your modifications and
      may provide additional or different license terms and conditions
      for use, reproduction, or distribution of Your modifications, or
      for any such Derivative Works as a whole, provided Your use,
      reproduction, and distribution of the Work otherwise complies with
      the conditions stated in this License.

   5. Submission of Contributions. Unless You explicitly state otherwise,
      any Contribution intentionally submitted for inclusion in the Work
      by You to the Licensor shall be under the terms and conditions of
      this License, without any additional terms or conditions.
      Notwithstanding the above, nothing herein shall supersede or modify
      the terms of any separate license agreement you may have executed
      with Licensor regarding such Contributions.

   6. Trademarks. This License does not grant permission to use the trade
      names, trademarks, service marks, or product names of the Licensor,
      except as required for reasonable and customary use in describing the
      origin of the Work and reproducing the content of the NOTICE file.

   7. Disclaimer of Warranty. Unless required by applicable law or
      agreed to in writing, Licensor provides the Work (and each
      Contributor provides its Contributions) on an "AS IS" BASIS,
      WITHOUT WARRANTIES OR CONDITIONS OF ANY KIND, either express or
      implied, including, without limitation, any warranties or conditions
      of TITLE, NON-INFRINGEMENT, MERCHANTABILITY, or FITNESS FOR A
      PARTICULAR PURPOSE. You are solely responsible for determining the
      appropriateness of using or redistributing the Work and assume any
      risks associated with Your exercise of permissions under this License.

   8. Limitation of Liability. In no event and under no legal theory,
      whether in tort (including negligence), contract, or otherwise,
      unless required by applicable law (such as deliberate and grossly
      negligent acts) or agreed to in writing, shall any Contributor be
      liable to You for damages, including any direct, indirect, special,
      incidental, or consequential damages of any character arising as a
      result of this License or out of the use or inability to use the
      Work (including but not limited to damages for loss of goodwill,
      work stoppage, computer failure or malfunction, or any and all
      other commercial damages or losses), even if such Contributor
      has been advised of the possibility of such damages.

   9. Accepting Warranty or Additional Liability. While redistributing
      the Work or Derivative Works thereof, You may choose to offer,
      and charge a fee for, acceptance of support, warranty, indemnity,
      or other liability obligations and/or rights consistent with this
      License. However, in accepting such obligations, You may act only
      on Your own behalf and on Your sole responsibility, not on behalf
      of any other Contributor, and only if You agree to indemnify,
      defend, and hold each Contributor harmless for any liability
      incurred by, or claims asserted against, such Contributor by reason
      of your accepting any such warranty or additional liability.

   END OF TERMS AND CONDITIONS

--------------------

has-flag 4.0.0 (MIT)

MIT License

Copyright (c) Sindre Sorhus <sindresorhus@gmail.com> (sindresorhus.com)

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.


--------------------

ms 2.1.3 (MIT)

The MIT License (MIT)

Copyright (c) 2020 Vercel, Inc.

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.


--------------------

source-map 0.6.1 (BSD-3-Clause)


Copyright (c) 2009-2011, Mozilla Foundation and contributors
All rights reserved.

Redistribution and use in source and binary forms, with or without
modification, are permitted provided that the following conditions are met:

* Redistributions of source code must retain the above copyright notice, this
  list of conditions and the following disclaimer.

* Redistributions in binary form must reproduce the above copyright notice,
  this list of conditions and the following disclaimer in the documentation
  and/or other materials provided with the distribution.

* Neither the names of the Mozilla Foundation nor the names of project
  contributors may be used to endorse or promote products derived from this
  software without specific prior written permission.

THIS SOFTWARE IS PROVIDED BY THE COPYRIGHT HOLDERS AND CONTRIBUTORS "AS IS" AND
ANY EXPRESS OR IMPLIED WARRANTIES, INCLUDING, BUT NOT LIMITED TO, THE IMPLIED
WARRANTIES OF MERCHANTABILITY AND FITNESS FOR A PARTICULAR PURPOSE ARE
DISCLAIMED. IN NO EVENT SHALL THE COPYRIGHT HOLDER OR CONTRIBUTORS BE LIABLE
FOR ANY DIRECT, INDIRECT, INCIDENTAL, SPECIAL, EXEMPLARY, OR CONSEQUENTIAL
DAMAGES (INCLUDING, BUT NOT LIMITED TO, PROCUREMENT OF SUBSTITUTE GOODS OR
SERVICES; LOSS OF USE, DATA, OR PROFITS; OR BUSINESS INTERRUPTION) HOWEVER
CAUSED AND ON ANY THEORY OF LIABILITY, WHETHER IN CONTRACT, STRICT LIABILITY,
OR TORT (INCLUDING NEGLIGENCE OR OTHERWISE) ARISING IN ANY WAY OUT OF THE USE
OF THIS SOFTWARE, EVEN IF ADVISED OF THE POSSIBILITY OF SUCH DAMAGE.


--------------------

source-map-support 0.5.21 (MIT)

The MIT License (MIT)

Copyright (c) 2014 Evan Wallace

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.


--------------------

supports-color 7.2.0 (MIT)

MIT License

Copyright (c) Sindre Sorhus <sindresorhus@gmail.com> (sindresorhus.com)

Permission is hereby granted, free of charge, to any person obtaining a copy of this software and associated documentation files (the "Software"), to deal in the Software without restriction, including without limitation the rights to use, copy, modify, merge, publish, distribute, sublicense, and/or sell copies of the Software, and to permit persons to whom the Software is furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE SOFTWARE.


--------------------

tslib 2.9.1 (0BSD)

Copyright (c) Microsoft Corporation.

Permission to use, copy, modify, and/or distribute this software for any
purpose with or without fee is hereby granted.

THE SOFTWARE IS PROVIDED "AS IS" AND THE AUTHOR DISCLAIMS ALL WARRANTIES WITH
REGARD TO THIS SOFTWARE INCLUDING ALL IMPLIED WARRANTIES OF MERCHANTABILITY
AND FITNESS. IN NO EVENT SHALL THE AUTHOR BE LIABLE FOR ANY SPECIAL, DIRECT,
INDIRECT, OR CONSEQUENTIAL DAMAGES OR ANY DAMAGES WHATSOEVER RESULTING FROM
LOSS OF USE, DATA OR PROFITS, WHETHER IN AN ACTION OF CONTRACT, NEGLIGENCE OR
OTHER TORTIOUS ACTION, ARISING OUT OF OR IN CONNECTION WITH THE USE OR
PERFORMANCE OF THIS SOFTWARE.

--------------------

tweetnacl 1.0.3 (Unlicense)

This is free and unencumbered software released into the public domain.

Anyone is free to copy, modify, publish, use, compile, sell, or
distribute this software, either in source code form or as a compiled
binary, for any purpose, commercial or non-commercial, and by any
means.

In jurisdictions that recognize copyright laws, the author or authors
of this software dedicate any and all copyright interest in the
software to the public domain. We make this dedication for the benefit
of the public at large and to the detriment of our heirs and
successors. We intend this dedication to be an overt act of
relinquishment in perpetuity of all present and future rights to this
software under copyright law.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND,
EXPRESS OR IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF
MERCHANTABILITY, FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT.
IN NO EVENT SHALL THE AUTHORS BE LIABLE FOR ANY CLAIM, DAMAGES OR
OTHER LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE,
ARISING FROM, OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR
OTHER DEALINGS IN THE SOFTWARE.

For more information, please refer to <http://unlicense.org>


--------------------

uqr 0.1.3 (MIT)

MIT License

Copyright (c) Project Nayuki
Copyright (c) 2023 Anthony Fu <https://github.com/antfu>

Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.

*/
