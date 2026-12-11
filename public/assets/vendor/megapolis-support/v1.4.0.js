var tm = Object.defineProperty;
var am = (x, A, _) => A in x ? tm(x, A, { enumerable: !0, configurable: !0, writable: !0, value: _ }) : x[A] = _;
var bu = (x, A, _) => am(x, typeof A != "symbol" ? A + "" : A, _);
var ff = { exports: {} }, pu = {};
/**
 * @license React
 * react-jsx-runtime.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var gr;
function em() {
  if (gr) return pu;
  gr = 1;
  var x = Symbol.for("react.transitional.element"), A = Symbol.for("react.fragment");
  function _(d, B, Q) {
    var Y = null;
    if (Q !== void 0 && (Y = "" + Q), B.key !== void 0 && (Y = "" + B.key), "key" in B) {
      Q = {};
      for (var ul in B)
        ul !== "key" && (Q[ul] = B[ul]);
    } else Q = B;
    return B = Q.ref, {
      $$typeof: x,
      type: d,
      key: Y,
      ref: B !== void 0 ? B : null,
      props: Q
    };
  }
  return pu.Fragment = A, pu.jsx = _, pu.jsxs = _, pu;
}
var Sr;
function um() {
  return Sr || (Sr = 1, ff.exports = em()), ff.exports;
}
var H = um(), sf = { exports: {} }, zu = {}, of = { exports: {} }, df = {};
/**
 * @license React
 * scheduler.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var br;
function nm() {
  return br || (br = 1, (function(x) {
    function A(S, b) {
      var M = S.length;
      S.push(b);
      l: for (; 0 < M; ) {
        var k = M - 1 >>> 1, tl = S[k];
        if (0 < B(tl, b))
          S[k] = b, S[M] = tl, M = k;
        else break l;
      }
    }
    function _(S) {
      return S.length === 0 ? null : S[0];
    }
    function d(S) {
      if (S.length === 0) return null;
      var b = S[0], M = S.pop();
      if (M !== b) {
        S[0] = M;
        l: for (var k = 0, tl = S.length, o = tl >>> 1; k < o; ) {
          var T = 2 * (k + 1) - 1, O = S[T], U = T + 1, Z = S[U];
          if (0 > B(O, M))
            U < tl && 0 > B(Z, O) ? (S[k] = Z, S[U] = M, k = U) : (S[k] = O, S[T] = M, k = T);
          else if (U < tl && 0 > B(Z, M))
            S[k] = Z, S[U] = M, k = U;
          else break l;
        }
      }
      return b;
    }
    function B(S, b) {
      var M = S.sortIndex - b.sortIndex;
      return M !== 0 ? M : S.id - b.id;
    }
    if (x.unstable_now = void 0, typeof performance == "object" && typeof performance.now == "function") {
      var Q = performance;
      x.unstable_now = function() {
        return Q.now();
      };
    } else {
      var Y = Date, ul = Y.now();
      x.unstable_now = function() {
        return Y.now() - ul;
      };
    }
    var D = [], z = [], V = 1, R = null, G = 3, bl = !1, ol = !1, El = !1, I = !1, $ = typeof setTimeout == "function" ? setTimeout : null, W = typeof clearTimeout == "function" ? clearTimeout : null, X = typeof setImmediate < "u" ? setImmediate : null;
    function pl(S) {
      for (var b = _(z); b !== null; ) {
        if (b.callback === null) d(z);
        else if (b.startTime <= S)
          d(z), b.sortIndex = b.expirationTime, A(D, b);
        else break;
        b = _(z);
      }
    }
    function Jl(S) {
      if (El = !1, pl(S), !ol)
        if (_(D) !== null)
          ol = !0, ql || (ql = !0, Cl());
        else {
          var b = _(z);
          b !== null && et(Jl, b.startTime - S);
        }
    }
    var ql = !1, F = -1, Yl = 5, Gl = -1;
    function Ct() {
      return I ? !0 : !(x.unstable_now() - Gl < Yl);
    }
    function at() {
      if (I = !1, ql) {
        var S = x.unstable_now();
        Gl = S;
        var b = !0;
        try {
          l: {
            ol = !1, El && (El = !1, W(F), F = -1), bl = !0;
            var M = G;
            try {
              t: {
                for (pl(S), R = _(D); R !== null && !(R.expirationTime > S && Ct()); ) {
                  var k = R.callback;
                  if (typeof k == "function") {
                    R.callback = null, G = R.priorityLevel;
                    var tl = k(
                      R.expirationTime <= S
                    );
                    if (S = x.unstable_now(), typeof tl == "function") {
                      R.callback = tl, pl(S), b = !0;
                      break t;
                    }
                    R === _(D) && d(D), pl(S);
                  } else d(D);
                  R = _(D);
                }
                if (R !== null) b = !0;
                else {
                  var o = _(z);
                  o !== null && et(
                    Jl,
                    o.startTime - S
                  ), b = !1;
                }
              }
              break l;
            } finally {
              R = null, G = M, bl = !1;
            }
            b = void 0;
          }
        } finally {
          b ? Cl() : ql = !1;
        }
      }
    }
    var Cl;
    if (typeof X == "function")
      Cl = function() {
        X(at);
      };
    else if (typeof MessageChannel < "u") {
      var Mt = new MessageChannel(), At = Mt.port2;
      Mt.port1.onmessage = at, Cl = function() {
        At.postMessage(null);
      };
    } else
      Cl = function() {
        $(at, 0);
      };
    function et(S, b) {
      F = $(function() {
        S(x.unstable_now());
      }, b);
    }
    x.unstable_IdlePriority = 5, x.unstable_ImmediatePriority = 1, x.unstable_LowPriority = 4, x.unstable_NormalPriority = 3, x.unstable_Profiling = null, x.unstable_UserBlockingPriority = 2, x.unstable_cancelCallback = function(S) {
      S.callback = null;
    }, x.unstable_forceFrameRate = function(S) {
      0 > S || 125 < S ? console.error(
        "forceFrameRate takes a positive int between 0 and 125, forcing frame rates higher than 125 fps is not supported"
      ) : Yl = 0 < S ? Math.floor(1e3 / S) : 5;
    }, x.unstable_getCurrentPriorityLevel = function() {
      return G;
    }, x.unstable_next = function(S) {
      switch (G) {
        case 1:
        case 2:
        case 3:
          var b = 3;
          break;
        default:
          b = G;
      }
      var M = G;
      G = b;
      try {
        return S();
      } finally {
        G = M;
      }
    }, x.unstable_requestPaint = function() {
      I = !0;
    }, x.unstable_runWithPriority = function(S, b) {
      switch (S) {
        case 1:
        case 2:
        case 3:
        case 4:
        case 5:
          break;
        default:
          S = 3;
      }
      var M = G;
      G = S;
      try {
        return b();
      } finally {
        G = M;
      }
    }, x.unstable_scheduleCallback = function(S, b, M) {
      var k = x.unstable_now();
      switch (typeof M == "object" && M !== null ? (M = M.delay, M = typeof M == "number" && 0 < M ? k + M : k) : M = k, S) {
        case 1:
          var tl = -1;
          break;
        case 2:
          tl = 250;
          break;
        case 5:
          tl = 1073741823;
          break;
        case 4:
          tl = 1e4;
          break;
        default:
          tl = 5e3;
      }
      return tl = M + tl, S = {
        id: V++,
        callback: b,
        priorityLevel: S,
        startTime: M,
        expirationTime: tl,
        sortIndex: -1
      }, M > k ? (S.sortIndex = M, A(z, S), _(D) === null && S === _(z) && (El ? (W(F), F = -1) : El = !0, et(Jl, M - k))) : (S.sortIndex = tl, A(D, S), ol || bl || (ol = !0, ql || (ql = !0, Cl()))), S;
    }, x.unstable_shouldYield = Ct, x.unstable_wrapCallback = function(S) {
      var b = G;
      return function() {
        var M = G;
        G = b;
        try {
          return S.apply(this, arguments);
        } finally {
          G = M;
        }
      };
    };
  })(df)), df;
}
var pr;
function im() {
  return pr || (pr = 1, of.exports = nm()), of.exports;
}
var rf = { exports: {} }, L = {};
/**
 * @license React
 * react.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var zr;
function cm() {
  if (zr) return L;
  zr = 1;
  var x = Symbol.for("react.transitional.element"), A = Symbol.for("react.portal"), _ = Symbol.for("react.fragment"), d = Symbol.for("react.strict_mode"), B = Symbol.for("react.profiler"), Q = Symbol.for("react.consumer"), Y = Symbol.for("react.context"), ul = Symbol.for("react.forward_ref"), D = Symbol.for("react.suspense"), z = Symbol.for("react.memo"), V = Symbol.for("react.lazy"), R = Symbol.for("react.activity"), G = Symbol.iterator;
  function bl(o) {
    return o === null || typeof o != "object" ? null : (o = G && o[G] || o["@@iterator"], typeof o == "function" ? o : null);
  }
  var ol = {
    isMounted: function() {
      return !1;
    },
    enqueueForceUpdate: function() {
    },
    enqueueReplaceState: function() {
    },
    enqueueSetState: function() {
    }
  }, El = Object.assign, I = {};
  function $(o, T, O) {
    this.props = o, this.context = T, this.refs = I, this.updater = O || ol;
  }
  $.prototype.isReactComponent = {}, $.prototype.setState = function(o, T) {
    if (typeof o != "object" && typeof o != "function" && o != null)
      throw Error(
        "takes an object of state variables to update or a function which returns an object of state variables."
      );
    this.updater.enqueueSetState(this, o, T, "setState");
  }, $.prototype.forceUpdate = function(o) {
    this.updater.enqueueForceUpdate(this, o, "forceUpdate");
  };
  function W() {
  }
  W.prototype = $.prototype;
  function X(o, T, O) {
    this.props = o, this.context = T, this.refs = I, this.updater = O || ol;
  }
  var pl = X.prototype = new W();
  pl.constructor = X, El(pl, $.prototype), pl.isPureReactComponent = !0;
  var Jl = Array.isArray;
  function ql() {
  }
  var F = { H: null, A: null, T: null, S: null }, Yl = Object.prototype.hasOwnProperty;
  function Gl(o, T, O) {
    var U = O.ref;
    return {
      $$typeof: x,
      type: o,
      key: T,
      ref: U !== void 0 ? U : null,
      props: O
    };
  }
  function Ct(o, T) {
    return Gl(o.type, T, o.props);
  }
  function at(o) {
    return typeof o == "object" && o !== null && o.$$typeof === x;
  }
  function Cl(o) {
    var T = { "=": "=0", ":": "=2" };
    return "$" + o.replace(/[=:]/g, function(O) {
      return T[O];
    });
  }
  var Mt = /\/+/g;
  function At(o, T) {
    return typeof o == "object" && o !== null && o.key != null ? Cl("" + o.key) : T.toString(36);
  }
  function et(o) {
    switch (o.status) {
      case "fulfilled":
        return o.value;
      case "rejected":
        throw o.reason;
      default:
        switch (typeof o.status == "string" ? o.then(ql, ql) : (o.status = "pending", o.then(
          function(T) {
            o.status === "pending" && (o.status = "fulfilled", o.value = T);
          },
          function(T) {
            o.status === "pending" && (o.status = "rejected", o.reason = T);
          }
        )), o.status) {
          case "fulfilled":
            return o.value;
          case "rejected":
            throw o.reason;
        }
    }
    throw o;
  }
  function S(o, T, O, U, Z) {
    var J = typeof o;
    (J === "undefined" || J === "boolean") && (o = null);
    var il = !1;
    if (o === null) il = !0;
    else
      switch (J) {
        case "bigint":
        case "string":
        case "number":
          il = !0;
          break;
        case "object":
          switch (o.$$typeof) {
            case x:
            case A:
              il = !0;
              break;
            case V:
              return il = o._init, S(
                il(o._payload),
                T,
                O,
                U,
                Z
              );
          }
      }
    if (il)
      return Z = Z(o), il = U === "" ? "." + At(o, 0) : U, Jl(Z) ? (O = "", il != null && (O = il.replace(Mt, "$&/") + "/"), S(Z, T, O, "", function(xe) {
        return xe;
      })) : Z != null && (at(Z) && (Z = Ct(
        Z,
        O + (Z.key == null || o && o.key === Z.key ? "" : ("" + Z.key).replace(
          Mt,
          "$&/"
        ) + "/") + il
      )), T.push(Z)), 1;
    il = 0;
    var Xl = U === "" ? "." : U + ":";
    if (Jl(o))
      for (var Al = 0; Al < o.length; Al++)
        U = o[Al], J = Xl + At(U, Al), il += S(
          U,
          T,
          O,
          J,
          Z
        );
    else if (Al = bl(o), typeof Al == "function")
      for (o = Al.call(o), Al = 0; !(U = o.next()).done; )
        U = U.value, J = Xl + At(U, Al++), il += S(
          U,
          T,
          O,
          J,
          Z
        );
    else if (J === "object") {
      if (typeof o.then == "function")
        return S(
          et(o),
          T,
          O,
          U,
          Z
        );
      throw T = String(o), Error(
        "Objects are not valid as a React child (found: " + (T === "[object Object]" ? "object with keys {" + Object.keys(o).join(", ") + "}" : T) + "). If you meant to render a collection of children, use an array instead."
      );
    }
    return il;
  }
  function b(o, T, O) {
    if (o == null) return o;
    var U = [], Z = 0;
    return S(o, U, "", "", function(J) {
      return T.call(O, J, Z++);
    }), U;
  }
  function M(o) {
    if (o._status === -1) {
      var T = o._result;
      T = T(), T.then(
        function(O) {
          (o._status === 0 || o._status === -1) && (o._status = 1, o._result = O);
        },
        function(O) {
          (o._status === 0 || o._status === -1) && (o._status = 2, o._result = O);
        }
      ), o._status === -1 && (o._status = 0, o._result = T);
    }
    if (o._status === 1) return o._result.default;
    throw o._result;
  }
  var k = typeof reportError == "function" ? reportError : function(o) {
    if (typeof window == "object" && typeof window.ErrorEvent == "function") {
      var T = new window.ErrorEvent("error", {
        bubbles: !0,
        cancelable: !0,
        message: typeof o == "object" && o !== null && typeof o.message == "string" ? String(o.message) : String(o),
        error: o
      });
      if (!window.dispatchEvent(T)) return;
    } else if (typeof process == "object" && typeof process.emit == "function") {
      process.emit("uncaughtException", o);
      return;
    }
    console.error(o);
  }, tl = {
    map: b,
    forEach: function(o, T, O) {
      b(
        o,
        function() {
          T.apply(this, arguments);
        },
        O
      );
    },
    count: function(o) {
      var T = 0;
      return b(o, function() {
        T++;
      }), T;
    },
    toArray: function(o) {
      return b(o, function(T) {
        return T;
      }) || [];
    },
    only: function(o) {
      if (!at(o))
        throw Error(
          "React.Children.only expected to receive a single React element child."
        );
      return o;
    }
  };
  return L.Activity = R, L.Children = tl, L.Component = $, L.Fragment = _, L.Profiler = B, L.PureComponent = X, L.StrictMode = d, L.Suspense = D, L.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = F, L.__COMPILER_RUNTIME = {
    __proto__: null,
    c: function(o) {
      return F.H.useMemoCache(o);
    }
  }, L.cache = function(o) {
    return function() {
      return o.apply(null, arguments);
    };
  }, L.cacheSignal = function() {
    return null;
  }, L.cloneElement = function(o, T, O) {
    if (o == null)
      throw Error(
        "The argument must be a React element, but you passed " + o + "."
      );
    var U = El({}, o.props), Z = o.key;
    if (T != null)
      for (J in T.key !== void 0 && (Z = "" + T.key), T)
        !Yl.call(T, J) || J === "key" || J === "__self" || J === "__source" || J === "ref" && T.ref === void 0 || (U[J] = T[J]);
    var J = arguments.length - 2;
    if (J === 1) U.children = O;
    else if (1 < J) {
      for (var il = Array(J), Xl = 0; Xl < J; Xl++)
        il[Xl] = arguments[Xl + 2];
      U.children = il;
    }
    return Gl(o.type, Z, U);
  }, L.createContext = function(o) {
    return o = {
      $$typeof: Y,
      _currentValue: o,
      _currentValue2: o,
      _threadCount: 0,
      Provider: null,
      Consumer: null
    }, o.Provider = o, o.Consumer = {
      $$typeof: Q,
      _context: o
    }, o;
  }, L.createElement = function(o, T, O) {
    var U, Z = {}, J = null;
    if (T != null)
      for (U in T.key !== void 0 && (J = "" + T.key), T)
        Yl.call(T, U) && U !== "key" && U !== "__self" && U !== "__source" && (Z[U] = T[U]);
    var il = arguments.length - 2;
    if (il === 1) Z.children = O;
    else if (1 < il) {
      for (var Xl = Array(il), Al = 0; Al < il; Al++)
        Xl[Al] = arguments[Al + 2];
      Z.children = Xl;
    }
    if (o && o.defaultProps)
      for (U in il = o.defaultProps, il)
        Z[U] === void 0 && (Z[U] = il[U]);
    return Gl(o, J, Z);
  }, L.createRef = function() {
    return { current: null };
  }, L.forwardRef = function(o) {
    return { $$typeof: ul, render: o };
  }, L.isValidElement = at, L.lazy = function(o) {
    return {
      $$typeof: V,
      _payload: { _status: -1, _result: o },
      _init: M
    };
  }, L.memo = function(o, T) {
    return {
      $$typeof: z,
      type: o,
      compare: T === void 0 ? null : T
    };
  }, L.startTransition = function(o) {
    var T = F.T, O = {};
    F.T = O;
    try {
      var U = o(), Z = F.S;
      Z !== null && Z(O, U), typeof U == "object" && U !== null && typeof U.then == "function" && U.then(ql, k);
    } catch (J) {
      k(J);
    } finally {
      T !== null && O.types !== null && (T.types = O.types), F.T = T;
    }
  }, L.unstable_useCacheRefresh = function() {
    return F.H.useCacheRefresh();
  }, L.use = function(o) {
    return F.H.use(o);
  }, L.useActionState = function(o, T, O) {
    return F.H.useActionState(o, T, O);
  }, L.useCallback = function(o, T) {
    return F.H.useCallback(o, T);
  }, L.useContext = function(o) {
    return F.H.useContext(o);
  }, L.useDebugValue = function() {
  }, L.useDeferredValue = function(o, T) {
    return F.H.useDeferredValue(o, T);
  }, L.useEffect = function(o, T) {
    return F.H.useEffect(o, T);
  }, L.useEffectEvent = function(o) {
    return F.H.useEffectEvent(o);
  }, L.useId = function() {
    return F.H.useId();
  }, L.useImperativeHandle = function(o, T, O) {
    return F.H.useImperativeHandle(o, T, O);
  }, L.useInsertionEffect = function(o, T) {
    return F.H.useInsertionEffect(o, T);
  }, L.useLayoutEffect = function(o, T) {
    return F.H.useLayoutEffect(o, T);
  }, L.useMemo = function(o, T) {
    return F.H.useMemo(o, T);
  }, L.useOptimistic = function(o, T) {
    return F.H.useOptimistic(o, T);
  }, L.useReducer = function(o, T, O) {
    return F.H.useReducer(o, T, O);
  }, L.useRef = function(o) {
    return F.H.useRef(o);
  }, L.useState = function(o) {
    return F.H.useState(o);
  }, L.useSyncExternalStore = function(o, T, O) {
    return F.H.useSyncExternalStore(
      o,
      T,
      O
    );
  }, L.useTransition = function() {
    return F.H.useTransition();
  }, L.version = "19.2.7", L;
}
var Tr;
function mf() {
  return Tr || (Tr = 1, rf.exports = cm()), rf.exports;
}
var hf = { exports: {} }, wl = {};
/**
 * @license React
 * react-dom.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var Er;
function fm() {
  if (Er) return wl;
  Er = 1;
  var x = mf();
  function A(D) {
    var z = "https://react.dev/errors/" + D;
    if (1 < arguments.length) {
      z += "?args[]=" + encodeURIComponent(arguments[1]);
      for (var V = 2; V < arguments.length; V++)
        z += "&args[]=" + encodeURIComponent(arguments[V]);
    }
    return "Minified React error #" + D + "; visit " + z + " for the full message or use the non-minified dev environment for full errors and additional helpful warnings.";
  }
  function _() {
  }
  var d = {
    d: {
      f: _,
      r: function() {
        throw Error(A(522));
      },
      D: _,
      C: _,
      L: _,
      m: _,
      X: _,
      S: _,
      M: _
    },
    p: 0,
    findDOMNode: null
  }, B = Symbol.for("react.portal");
  function Q(D, z, V) {
    var R = 3 < arguments.length && arguments[3] !== void 0 ? arguments[3] : null;
    return {
      $$typeof: B,
      key: R == null ? null : "" + R,
      children: D,
      containerInfo: z,
      implementation: V
    };
  }
  var Y = x.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE;
  function ul(D, z) {
    if (D === "font") return "";
    if (typeof z == "string")
      return z === "use-credentials" ? z : "";
  }
  return wl.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE = d, wl.createPortal = function(D, z) {
    var V = 2 < arguments.length && arguments[2] !== void 0 ? arguments[2] : null;
    if (!z || z.nodeType !== 1 && z.nodeType !== 9 && z.nodeType !== 11)
      throw Error(A(299));
    return Q(D, z, null, V);
  }, wl.flushSync = function(D) {
    var z = Y.T, V = d.p;
    try {
      if (Y.T = null, d.p = 2, D) return D();
    } finally {
      Y.T = z, d.p = V, d.d.f();
    }
  }, wl.preconnect = function(D, z) {
    typeof D == "string" && (z ? (z = z.crossOrigin, z = typeof z == "string" ? z === "use-credentials" ? z : "" : void 0) : z = null, d.d.C(D, z));
  }, wl.prefetchDNS = function(D) {
    typeof D == "string" && d.d.D(D);
  }, wl.preinit = function(D, z) {
    if (typeof D == "string" && z && typeof z.as == "string") {
      var V = z.as, R = ul(V, z.crossOrigin), G = typeof z.integrity == "string" ? z.integrity : void 0, bl = typeof z.fetchPriority == "string" ? z.fetchPriority : void 0;
      V === "style" ? d.d.S(
        D,
        typeof z.precedence == "string" ? z.precedence : void 0,
        {
          crossOrigin: R,
          integrity: G,
          fetchPriority: bl
        }
      ) : V === "script" && d.d.X(D, {
        crossOrigin: R,
        integrity: G,
        fetchPriority: bl,
        nonce: typeof z.nonce == "string" ? z.nonce : void 0
      });
    }
  }, wl.preinitModule = function(D, z) {
    if (typeof D == "string")
      if (typeof z == "object" && z !== null) {
        if (z.as == null || z.as === "script") {
          var V = ul(
            z.as,
            z.crossOrigin
          );
          d.d.M(D, {
            crossOrigin: V,
            integrity: typeof z.integrity == "string" ? z.integrity : void 0,
            nonce: typeof z.nonce == "string" ? z.nonce : void 0
          });
        }
      } else z == null && d.d.M(D);
  }, wl.preload = function(D, z) {
    if (typeof D == "string" && typeof z == "object" && z !== null && typeof z.as == "string") {
      var V = z.as, R = ul(V, z.crossOrigin);
      d.d.L(D, V, {
        crossOrigin: R,
        integrity: typeof z.integrity == "string" ? z.integrity : void 0,
        nonce: typeof z.nonce == "string" ? z.nonce : void 0,
        type: typeof z.type == "string" ? z.type : void 0,
        fetchPriority: typeof z.fetchPriority == "string" ? z.fetchPriority : void 0,
        referrerPolicy: typeof z.referrerPolicy == "string" ? z.referrerPolicy : void 0,
        imageSrcSet: typeof z.imageSrcSet == "string" ? z.imageSrcSet : void 0,
        imageSizes: typeof z.imageSizes == "string" ? z.imageSizes : void 0,
        media: typeof z.media == "string" ? z.media : void 0
      });
    }
  }, wl.preloadModule = function(D, z) {
    if (typeof D == "string")
      if (z) {
        var V = ul(z.as, z.crossOrigin);
        d.d.m(D, {
          as: typeof z.as == "string" && z.as !== "script" ? z.as : void 0,
          crossOrigin: V,
          integrity: typeof z.integrity == "string" ? z.integrity : void 0
        });
      } else d.d.m(D);
  }, wl.requestFormReset = function(D) {
    d.d.r(D);
  }, wl.unstable_batchedUpdates = function(D, z) {
    return D(z);
  }, wl.useFormState = function(D, z, V) {
    return Y.H.useFormState(D, z, V);
  }, wl.useFormStatus = function() {
    return Y.H.useHostTransitionStatus();
  }, wl.version = "19.2.7", wl;
}
var Ar;
function sm() {
  if (Ar) return hf.exports;
  Ar = 1;
  function x() {
    if (!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ > "u" || typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE != "function"))
      try {
        __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(x);
      } catch (A) {
        console.error(A);
      }
  }
  return x(), hf.exports = fm(), hf.exports;
}
/**
 * @license React
 * react-dom-client.production.js
 *
 * Copyright (c) Meta Platforms, Inc. and affiliates.
 *
 * This source code is licensed under the MIT license found in the
 * LICENSE file in the root directory of this source tree.
 */
var _r;
function om() {
  if (_r) return zu;
  _r = 1;
  var x = im(), A = mf(), _ = sm();
  function d(l) {
    var t = "https://react.dev/errors/" + l;
    if (1 < arguments.length) {
      t += "?args[]=" + encodeURIComponent(arguments[1]);
      for (var a = 2; a < arguments.length; a++)
        t += "&args[]=" + encodeURIComponent(arguments[a]);
    }
    return "Minified React error #" + l + "; visit " + t + " for the full message or use the non-minified dev environment for full errors and additional helpful warnings.";
  }
  function B(l) {
    return !(!l || l.nodeType !== 1 && l.nodeType !== 9 && l.nodeType !== 11);
  }
  function Q(l) {
    var t = l, a = l;
    if (l.alternate) for (; t.return; ) t = t.return;
    else {
      l = t;
      do
        t = l, (t.flags & 4098) !== 0 && (a = t.return), l = t.return;
      while (l);
    }
    return t.tag === 3 ? a : null;
  }
  function Y(l) {
    if (l.tag === 13) {
      var t = l.memoizedState;
      if (t === null && (l = l.alternate, l !== null && (t = l.memoizedState)), t !== null) return t.dehydrated;
    }
    return null;
  }
  function ul(l) {
    if (l.tag === 31) {
      var t = l.memoizedState;
      if (t === null && (l = l.alternate, l !== null && (t = l.memoizedState)), t !== null) return t.dehydrated;
    }
    return null;
  }
  function D(l) {
    if (Q(l) !== l)
      throw Error(d(188));
  }
  function z(l) {
    var t = l.alternate;
    if (!t) {
      if (t = Q(l), t === null) throw Error(d(188));
      return t !== l ? null : l;
    }
    for (var a = l, e = t; ; ) {
      var u = a.return;
      if (u === null) break;
      var n = u.alternate;
      if (n === null) {
        if (e = u.return, e !== null) {
          a = e;
          continue;
        }
        break;
      }
      if (u.child === n.child) {
        for (n = u.child; n; ) {
          if (n === a) return D(u), l;
          if (n === e) return D(u), t;
          n = n.sibling;
        }
        throw Error(d(188));
      }
      if (a.return !== e.return) a = u, e = n;
      else {
        for (var i = !1, c = u.child; c; ) {
          if (c === a) {
            i = !0, a = u, e = n;
            break;
          }
          if (c === e) {
            i = !0, e = u, a = n;
            break;
          }
          c = c.sibling;
        }
        if (!i) {
          for (c = n.child; c; ) {
            if (c === a) {
              i = !0, a = n, e = u;
              break;
            }
            if (c === e) {
              i = !0, e = n, a = u;
              break;
            }
            c = c.sibling;
          }
          if (!i) throw Error(d(189));
        }
      }
      if (a.alternate !== e) throw Error(d(190));
    }
    if (a.tag !== 3) throw Error(d(188));
    return a.stateNode.current === a ? l : t;
  }
  function V(l) {
    var t = l.tag;
    if (t === 5 || t === 26 || t === 27 || t === 6) return l;
    for (l = l.child; l !== null; ) {
      if (t = V(l), t !== null) return t;
      l = l.sibling;
    }
    return null;
  }
  var R = Object.assign, G = Symbol.for("react.element"), bl = Symbol.for("react.transitional.element"), ol = Symbol.for("react.portal"), El = Symbol.for("react.fragment"), I = Symbol.for("react.strict_mode"), $ = Symbol.for("react.profiler"), W = Symbol.for("react.consumer"), X = Symbol.for("react.context"), pl = Symbol.for("react.forward_ref"), Jl = Symbol.for("react.suspense"), ql = Symbol.for("react.suspense_list"), F = Symbol.for("react.memo"), Yl = Symbol.for("react.lazy"), Gl = Symbol.for("react.activity"), Ct = Symbol.for("react.memo_cache_sentinel"), at = Symbol.iterator;
  function Cl(l) {
    return l === null || typeof l != "object" ? null : (l = at && l[at] || l["@@iterator"], typeof l == "function" ? l : null);
  }
  var Mt = Symbol.for("react.client.reference");
  function At(l) {
    if (l == null) return null;
    if (typeof l == "function")
      return l.$$typeof === Mt ? null : l.displayName || l.name || null;
    if (typeof l == "string") return l;
    switch (l) {
      case El:
        return "Fragment";
      case $:
        return "Profiler";
      case I:
        return "StrictMode";
      case Jl:
        return "Suspense";
      case ql:
        return "SuspenseList";
      case Gl:
        return "Activity";
    }
    if (typeof l == "object")
      switch (l.$$typeof) {
        case ol:
          return "Portal";
        case X:
          return l.displayName || "Context";
        case W:
          return (l._context.displayName || "Context") + ".Consumer";
        case pl:
          var t = l.render;
          return l = l.displayName, l || (l = t.displayName || t.name || "", l = l !== "" ? "ForwardRef(" + l + ")" : "ForwardRef"), l;
        case F:
          return t = l.displayName || null, t !== null ? t : At(l.type) || "Memo";
        case Yl:
          t = l._payload, l = l._init;
          try {
            return At(l(t));
          } catch {
          }
      }
    return null;
  }
  var et = Array.isArray, S = A.__CLIENT_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE, b = _.__DOM_INTERNALS_DO_NOT_USE_OR_WARN_USERS_THEY_CANNOT_UPGRADE, M = {
    pending: !1,
    data: null,
    method: null,
    action: null
  }, k = [], tl = -1;
  function o(l) {
    return { current: l };
  }
  function T(l) {
    0 > tl || (l.current = k[tl], k[tl] = null, tl--);
  }
  function O(l, t) {
    tl++, k[tl] = l.current, l.current = t;
  }
  var U = o(null), Z = o(null), J = o(null), il = o(null);
  function Xl(l, t) {
    switch (O(J, t), O(Z, l), O(U, null), t.nodeType) {
      case 9:
      case 11:
        l = (l = t.documentElement) && (l = l.namespaceURI) ? Xd(l) : 0;
        break;
      default:
        if (l = t.tagName, t = t.namespaceURI)
          t = Xd(t), l = Qd(t, l);
        else
          switch (l) {
            case "svg":
              l = 1;
              break;
            case "math":
              l = 2;
              break;
            default:
              l = 0;
          }
    }
    T(U), O(U, l);
  }
  function Al() {
    T(U), T(Z), T(J);
  }
  function xe(l) {
    l.memoizedState !== null && O(il, l);
    var t = U.current, a = Qd(t, l.type);
    t !== a && (O(Z, l), O(U, a));
  }
  function Eu(l) {
    Z.current === l && (T(U), T(Z)), il.current === l && (T(il), yu._currentValue = M);
  }
  var Vn, yf;
  function Ea(l) {
    if (Vn === void 0)
      try {
        throw Error();
      } catch (a) {
        var t = a.stack.trim().match(/\n( *(at )?)/);
        Vn = t && t[1] || "", yf = -1 < a.stack.indexOf(`
    at`) ? " (<anonymous>)" : -1 < a.stack.indexOf("@") ? "@unknown:0:0" : "";
      }
    return `
` + Vn + l + yf;
  }
  var Ln = !1;
  function Kn(l, t) {
    if (!l || Ln) return "";
    Ln = !0;
    var a = Error.prepareStackTrace;
    Error.prepareStackTrace = void 0;
    try {
      var e = {
        DetermineComponentFrameRoot: function() {
          try {
            if (t) {
              var E = function() {
                throw Error();
              };
              if (Object.defineProperty(E.prototype, "props", {
                set: function() {
                  throw Error();
                }
              }), typeof Reflect == "object" && Reflect.construct) {
                try {
                  Reflect.construct(E, []);
                } catch (v) {
                  var y = v;
                }
                Reflect.construct(l, [], E);
              } else {
                try {
                  E.call();
                } catch (v) {
                  y = v;
                }
                l.call(E.prototype);
              }
            } else {
              try {
                throw Error();
              } catch (v) {
                y = v;
              }
              (E = l()) && typeof E.catch == "function" && E.catch(function() {
              });
            }
          } catch (v) {
            if (v && y && typeof v.stack == "string")
              return [v.stack, y.stack];
          }
          return [null, null];
        }
      };
      e.DetermineComponentFrameRoot.displayName = "DetermineComponentFrameRoot";
      var u = Object.getOwnPropertyDescriptor(
        e.DetermineComponentFrameRoot,
        "name"
      );
      u && u.configurable && Object.defineProperty(
        e.DetermineComponentFrameRoot,
        "name",
        { value: "DetermineComponentFrameRoot" }
      );
      var n = e.DetermineComponentFrameRoot(), i = n[0], c = n[1];
      if (i && c) {
        var f = i.split(`
`), m = c.split(`
`);
        for (u = e = 0; e < f.length && !f[e].includes("DetermineComponentFrameRoot"); )
          e++;
        for (; u < m.length && !m[u].includes(
          "DetermineComponentFrameRoot"
        ); )
          u++;
        if (e === f.length || u === m.length)
          for (e = f.length - 1, u = m.length - 1; 1 <= e && 0 <= u && f[e] !== m[u]; )
            u--;
        for (; 1 <= e && 0 <= u; e--, u--)
          if (f[e] !== m[u]) {
            if (e !== 1 || u !== 1)
              do
                if (e--, u--, 0 > u || f[e] !== m[u]) {
                  var g = `
` + f[e].replace(" at new ", " at ");
                  return l.displayName && g.includes("<anonymous>") && (g = g.replace("<anonymous>", l.displayName)), g;
                }
              while (1 <= e && 0 <= u);
            break;
          }
      }
    } finally {
      Ln = !1, Error.prepareStackTrace = a;
    }
    return (a = l ? l.displayName || l.name : "") ? Ea(a) : "";
  }
  function Hr(l, t) {
    switch (l.tag) {
      case 26:
      case 27:
      case 5:
        return Ea(l.type);
      case 16:
        return Ea("Lazy");
      case 13:
        return l.child !== t && t !== null ? Ea("Suspense Fallback") : Ea("Suspense");
      case 19:
        return Ea("SuspenseList");
      case 0:
      case 15:
        return Kn(l.type, !1);
      case 11:
        return Kn(l.type.render, !1);
      case 1:
        return Kn(l.type, !0);
      case 31:
        return Ea("Activity");
      default:
        return "";
    }
  }
  function vf(l) {
    try {
      var t = "", a = null;
      do
        t += Hr(l, a), a = l, l = l.return;
      while (l);
      return t;
    } catch (e) {
      return `
Error generating stack: ` + e.message + `
` + e.stack;
    }
  }
  var Jn = Object.prototype.hasOwnProperty, wn = x.unstable_scheduleCallback, Wn = x.unstable_cancelCallback, Cr = x.unstable_shouldYield, Rr = x.unstable_requestPaint, ut = x.unstable_now, qr = x.unstable_getCurrentPriorityLevel, gf = x.unstable_ImmediatePriority, Sf = x.unstable_UserBlockingPriority, Au = x.unstable_NormalPriority, jr = x.unstable_LowPriority, bf = x.unstable_IdlePriority, Br = x.log, Yr = x.unstable_setDisableYieldValue, Oe = null, nt = null;
  function It(l) {
    if (typeof Br == "function" && Yr(l), nt && typeof nt.setStrictMode == "function")
      try {
        nt.setStrictMode(Oe, l);
      } catch {
      }
  }
  var it = Math.clz32 ? Math.clz32 : Qr, Gr = Math.log, Xr = Math.LN2;
  function Qr(l) {
    return l >>>= 0, l === 0 ? 32 : 31 - (Gr(l) / Xr | 0) | 0;
  }
  var _u = 256, xu = 262144, Ou = 4194304;
  function Aa(l) {
    var t = l & 42;
    if (t !== 0) return t;
    switch (l & -l) {
      case 1:
        return 1;
      case 2:
        return 2;
      case 4:
        return 4;
      case 8:
        return 8;
      case 16:
        return 16;
      case 32:
        return 32;
      case 64:
        return 64;
      case 128:
        return 128;
      case 256:
      case 512:
      case 1024:
      case 2048:
      case 4096:
      case 8192:
      case 16384:
      case 32768:
      case 65536:
      case 131072:
        return l & 261888;
      case 262144:
      case 524288:
      case 1048576:
      case 2097152:
        return l & 3932160;
      case 4194304:
      case 8388608:
      case 16777216:
      case 33554432:
        return l & 62914560;
      case 67108864:
        return 67108864;
      case 134217728:
        return 134217728;
      case 268435456:
        return 268435456;
      case 536870912:
        return 536870912;
      case 1073741824:
        return 0;
      default:
        return l;
    }
  }
  function Mu(l, t, a) {
    var e = l.pendingLanes;
    if (e === 0) return 0;
    var u = 0, n = l.suspendedLanes, i = l.pingedLanes;
    l = l.warmLanes;
    var c = e & 134217727;
    return c !== 0 ? (e = c & ~n, e !== 0 ? u = Aa(e) : (i &= c, i !== 0 ? u = Aa(i) : a || (a = c & ~l, a !== 0 && (u = Aa(a))))) : (c = e & ~n, c !== 0 ? u = Aa(c) : i !== 0 ? u = Aa(i) : a || (a = e & ~l, a !== 0 && (u = Aa(a)))), u === 0 ? 0 : t !== 0 && t !== u && (t & n) === 0 && (n = u & -u, a = t & -t, n >= a || n === 32 && (a & 4194048) !== 0) ? t : u;
  }
  function Me(l, t) {
    return (l.pendingLanes & ~(l.suspendedLanes & ~l.pingedLanes) & t) === 0;
  }
  function Zr(l, t) {
    switch (l) {
      case 1:
      case 2:
      case 4:
      case 8:
      case 64:
        return t + 250;
      case 16:
      case 32:
      case 128:
      case 256:
      case 512:
      case 1024:
      case 2048:
      case 4096:
      case 8192:
      case 16384:
      case 32768:
      case 65536:
      case 131072:
      case 262144:
      case 524288:
      case 1048576:
      case 2097152:
        return t + 5e3;
      case 4194304:
      case 8388608:
      case 16777216:
      case 33554432:
        return -1;
      case 67108864:
      case 134217728:
      case 268435456:
      case 536870912:
      case 1073741824:
        return -1;
      default:
        return -1;
    }
  }
  function pf() {
    var l = Ou;
    return Ou <<= 1, (Ou & 62914560) === 0 && (Ou = 4194304), l;
  }
  function $n(l) {
    for (var t = [], a = 0; 31 > a; a++) t.push(l);
    return t;
  }
  function De(l, t) {
    l.pendingLanes |= t, t !== 268435456 && (l.suspendedLanes = 0, l.pingedLanes = 0, l.warmLanes = 0);
  }
  function Vr(l, t, a, e, u, n) {
    var i = l.pendingLanes;
    l.pendingLanes = a, l.suspendedLanes = 0, l.pingedLanes = 0, l.warmLanes = 0, l.expiredLanes &= a, l.entangledLanes &= a, l.errorRecoveryDisabledLanes &= a, l.shellSuspendCounter = 0;
    var c = l.entanglements, f = l.expirationTimes, m = l.hiddenUpdates;
    for (a = i & ~a; 0 < a; ) {
      var g = 31 - it(a), E = 1 << g;
      c[g] = 0, f[g] = -1;
      var y = m[g];
      if (y !== null)
        for (m[g] = null, g = 0; g < y.length; g++) {
          var v = y[g];
          v !== null && (v.lane &= -536870913);
        }
      a &= ~E;
    }
    e !== 0 && zf(l, e, 0), n !== 0 && u === 0 && l.tag !== 0 && (l.suspendedLanes |= n & ~(i & ~t));
  }
  function zf(l, t, a) {
    l.pendingLanes |= t, l.suspendedLanes &= ~t;
    var e = 31 - it(t);
    l.entangledLanes |= t, l.entanglements[e] = l.entanglements[e] | 1073741824 | a & 261930;
  }
  function Tf(l, t) {
    var a = l.entangledLanes |= t;
    for (l = l.entanglements; a; ) {
      var e = 31 - it(a), u = 1 << e;
      u & t | l[e] & t && (l[e] |= t), a &= ~u;
    }
  }
  function Ef(l, t) {
    var a = t & -t;
    return a = (a & 42) !== 0 ? 1 : kn(a), (a & (l.suspendedLanes | t)) !== 0 ? 0 : a;
  }
  function kn(l) {
    switch (l) {
      case 2:
        l = 1;
        break;
      case 8:
        l = 4;
        break;
      case 32:
        l = 16;
        break;
      case 256:
      case 512:
      case 1024:
      case 2048:
      case 4096:
      case 8192:
      case 16384:
      case 32768:
      case 65536:
      case 131072:
      case 262144:
      case 524288:
      case 1048576:
      case 2097152:
      case 4194304:
      case 8388608:
      case 16777216:
      case 33554432:
        l = 128;
        break;
      case 268435456:
        l = 134217728;
        break;
      default:
        l = 0;
    }
    return l;
  }
  function Fn(l) {
    return l &= -l, 2 < l ? 8 < l ? (l & 134217727) !== 0 ? 32 : 268435456 : 8 : 2;
  }
  function Af() {
    var l = b.p;
    return l !== 0 ? l : (l = window.event, l === void 0 ? 32 : or(l.type));
  }
  function _f(l, t) {
    var a = b.p;
    try {
      return b.p = l, t();
    } finally {
      b.p = a;
    }
  }
  var Pt = Math.random().toString(36).slice(2), Ql = "__reactFiber$" + Pt, $l = "__reactProps$" + Pt, Za = "__reactContainer$" + Pt, In = "__reactEvents$" + Pt, Lr = "__reactListeners$" + Pt, Kr = "__reactHandles$" + Pt, xf = "__reactResources$" + Pt, Ue = "__reactMarker$" + Pt;
  function Pn(l) {
    delete l[Ql], delete l[$l], delete l[In], delete l[Lr], delete l[Kr];
  }
  function Va(l) {
    var t = l[Ql];
    if (t) return t;
    for (var a = l.parentNode; a; ) {
      if (t = a[Za] || a[Ql]) {
        if (a = t.alternate, t.child !== null || a !== null && a.child !== null)
          for (l = Wd(l); l !== null; ) {
            if (a = l[Ql]) return a;
            l = Wd(l);
          }
        return t;
      }
      l = a, a = l.parentNode;
    }
    return null;
  }
  function La(l) {
    if (l = l[Ql] || l[Za]) {
      var t = l.tag;
      if (t === 5 || t === 6 || t === 13 || t === 31 || t === 26 || t === 27 || t === 3)
        return l;
    }
    return null;
  }
  function Ne(l) {
    var t = l.tag;
    if (t === 5 || t === 26 || t === 27 || t === 6) return l.stateNode;
    throw Error(d(33));
  }
  function Ka(l) {
    var t = l[xf];
    return t || (t = l[xf] = { hoistableStyles: /* @__PURE__ */ new Map(), hoistableScripts: /* @__PURE__ */ new Map() }), t;
  }
  function jl(l) {
    l[Ue] = !0;
  }
  var Of = /* @__PURE__ */ new Set(), Mf = {};
  function _a(l, t) {
    Ja(l, t), Ja(l + "Capture", t);
  }
  function Ja(l, t) {
    for (Mf[l] = t, l = 0; l < t.length; l++)
      Of.add(t[l]);
  }
  var Jr = RegExp(
    "^[:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD][:A-Z_a-z\\u00C0-\\u00D6\\u00D8-\\u00F6\\u00F8-\\u02FF\\u0370-\\u037D\\u037F-\\u1FFF\\u200C-\\u200D\\u2070-\\u218F\\u2C00-\\u2FEF\\u3001-\\uD7FF\\uF900-\\uFDCF\\uFDF0-\\uFFFD\\-.0-9\\u00B7\\u0300-\\u036F\\u203F-\\u2040]*$"
  ), Df = {}, Uf = {};
  function wr(l) {
    return Jn.call(Uf, l) ? !0 : Jn.call(Df, l) ? !1 : Jr.test(l) ? Uf[l] = !0 : (Df[l] = !0, !1);
  }
  function Du(l, t, a) {
    if (wr(t))
      if (a === null) l.removeAttribute(t);
      else {
        switch (typeof a) {
          case "undefined":
          case "function":
          case "symbol":
            l.removeAttribute(t);
            return;
          case "boolean":
            var e = t.toLowerCase().slice(0, 5);
            if (e !== "data-" && e !== "aria-") {
              l.removeAttribute(t);
              return;
            }
        }
        l.setAttribute(t, "" + a);
      }
  }
  function Uu(l, t, a) {
    if (a === null) l.removeAttribute(t);
    else {
      switch (typeof a) {
        case "undefined":
        case "function":
        case "symbol":
        case "boolean":
          l.removeAttribute(t);
          return;
      }
      l.setAttribute(t, "" + a);
    }
  }
  function Rt(l, t, a, e) {
    if (e === null) l.removeAttribute(a);
    else {
      switch (typeof e) {
        case "undefined":
        case "function":
        case "symbol":
        case "boolean":
          l.removeAttribute(a);
          return;
      }
      l.setAttributeNS(t, a, "" + e);
    }
  }
  function mt(l) {
    switch (typeof l) {
      case "bigint":
      case "boolean":
      case "number":
      case "string":
      case "undefined":
        return l;
      case "object":
        return l;
      default:
        return "";
    }
  }
  function Nf(l) {
    var t = l.type;
    return (l = l.nodeName) && l.toLowerCase() === "input" && (t === "checkbox" || t === "radio");
  }
  function Wr(l, t, a) {
    var e = Object.getOwnPropertyDescriptor(
      l.constructor.prototype,
      t
    );
    if (!l.hasOwnProperty(t) && typeof e < "u" && typeof e.get == "function" && typeof e.set == "function") {
      var u = e.get, n = e.set;
      return Object.defineProperty(l, t, {
        configurable: !0,
        get: function() {
          return u.call(this);
        },
        set: function(i) {
          a = "" + i, n.call(this, i);
        }
      }), Object.defineProperty(l, t, {
        enumerable: e.enumerable
      }), {
        getValue: function() {
          return a;
        },
        setValue: function(i) {
          a = "" + i;
        },
        stopTracking: function() {
          l._valueTracker = null, delete l[t];
        }
      };
    }
  }
  function li(l) {
    if (!l._valueTracker) {
      var t = Nf(l) ? "checked" : "value";
      l._valueTracker = Wr(
        l,
        t,
        "" + l[t]
      );
    }
  }
  function Hf(l) {
    if (!l) return !1;
    var t = l._valueTracker;
    if (!t) return !0;
    var a = t.getValue(), e = "";
    return l && (e = Nf(l) ? l.checked ? "true" : "false" : l.value), l = e, l !== a ? (t.setValue(l), !0) : !1;
  }
  function Nu(l) {
    if (l = l || (typeof document < "u" ? document : void 0), typeof l > "u") return null;
    try {
      return l.activeElement || l.body;
    } catch {
      return l.body;
    }
  }
  var $r = /[\n"\\]/g;
  function yt(l) {
    return l.replace(
      $r,
      function(t) {
        return "\\" + t.charCodeAt(0).toString(16) + " ";
      }
    );
  }
  function ti(l, t, a, e, u, n, i, c) {
    l.name = "", i != null && typeof i != "function" && typeof i != "symbol" && typeof i != "boolean" ? l.type = i : l.removeAttribute("type"), t != null ? i === "number" ? (t === 0 && l.value === "" || l.value != t) && (l.value = "" + mt(t)) : l.value !== "" + mt(t) && (l.value = "" + mt(t)) : i !== "submit" && i !== "reset" || l.removeAttribute("value"), t != null ? ai(l, i, mt(t)) : a != null ? ai(l, i, mt(a)) : e != null && l.removeAttribute("value"), u == null && n != null && (l.defaultChecked = !!n), u != null && (l.checked = u && typeof u != "function" && typeof u != "symbol"), c != null && typeof c != "function" && typeof c != "symbol" && typeof c != "boolean" ? l.name = "" + mt(c) : l.removeAttribute("name");
  }
  function Cf(l, t, a, e, u, n, i, c) {
    if (n != null && typeof n != "function" && typeof n != "symbol" && typeof n != "boolean" && (l.type = n), t != null || a != null) {
      if (!(n !== "submit" && n !== "reset" || t != null)) {
        li(l);
        return;
      }
      a = a != null ? "" + mt(a) : "", t = t != null ? "" + mt(t) : a, c || t === l.value || (l.value = t), l.defaultValue = t;
    }
    e = e ?? u, e = typeof e != "function" && typeof e != "symbol" && !!e, l.checked = c ? l.checked : !!e, l.defaultChecked = !!e, i != null && typeof i != "function" && typeof i != "symbol" && typeof i != "boolean" && (l.name = i), li(l);
  }
  function ai(l, t, a) {
    t === "number" && Nu(l.ownerDocument) === l || l.defaultValue === "" + a || (l.defaultValue = "" + a);
  }
  function wa(l, t, a, e) {
    if (l = l.options, t) {
      t = {};
      for (var u = 0; u < a.length; u++)
        t["$" + a[u]] = !0;
      for (a = 0; a < l.length; a++)
        u = t.hasOwnProperty("$" + l[a].value), l[a].selected !== u && (l[a].selected = u), u && e && (l[a].defaultSelected = !0);
    } else {
      for (a = "" + mt(a), t = null, u = 0; u < l.length; u++) {
        if (l[u].value === a) {
          l[u].selected = !0, e && (l[u].defaultSelected = !0);
          return;
        }
        t !== null || l[u].disabled || (t = l[u]);
      }
      t !== null && (t.selected = !0);
    }
  }
  function Rf(l, t, a) {
    if (t != null && (t = "" + mt(t), t !== l.value && (l.value = t), a == null)) {
      l.defaultValue !== t && (l.defaultValue = t);
      return;
    }
    l.defaultValue = a != null ? "" + mt(a) : "";
  }
  function qf(l, t, a, e) {
    if (t == null) {
      if (e != null) {
        if (a != null) throw Error(d(92));
        if (et(e)) {
          if (1 < e.length) throw Error(d(93));
          e = e[0];
        }
        a = e;
      }
      a == null && (a = ""), t = a;
    }
    a = mt(t), l.defaultValue = a, e = l.textContent, e === a && e !== "" && e !== null && (l.value = e), li(l);
  }
  function Wa(l, t) {
    if (t) {
      var a = l.firstChild;
      if (a && a === l.lastChild && a.nodeType === 3) {
        a.nodeValue = t;
        return;
      }
    }
    l.textContent = t;
  }
  var kr = new Set(
    "animationIterationCount aspectRatio borderImageOutset borderImageSlice borderImageWidth boxFlex boxFlexGroup boxOrdinalGroup columnCount columns flex flexGrow flexPositive flexShrink flexNegative flexOrder gridArea gridRow gridRowEnd gridRowSpan gridRowStart gridColumn gridColumnEnd gridColumnSpan gridColumnStart fontWeight lineClamp lineHeight opacity order orphans scale tabSize widows zIndex zoom fillOpacity floodOpacity stopOpacity strokeDasharray strokeDashoffset strokeMiterlimit strokeOpacity strokeWidth MozAnimationIterationCount MozBoxFlex MozBoxFlexGroup MozLineClamp msAnimationIterationCount msFlex msZoom msFlexGrow msFlexNegative msFlexOrder msFlexPositive msFlexShrink msGridColumn msGridColumnSpan msGridRow msGridRowSpan WebkitAnimationIterationCount WebkitBoxFlex WebKitBoxFlexGroup WebkitBoxOrdinalGroup WebkitColumnCount WebkitColumns WebkitFlex WebkitFlexGrow WebkitFlexPositive WebkitFlexShrink WebkitLineClamp".split(
      " "
    )
  );
  function jf(l, t, a) {
    var e = t.indexOf("--") === 0;
    a == null || typeof a == "boolean" || a === "" ? e ? l.setProperty(t, "") : t === "float" ? l.cssFloat = "" : l[t] = "" : e ? l.setProperty(t, a) : typeof a != "number" || a === 0 || kr.has(t) ? t === "float" ? l.cssFloat = a : l[t] = ("" + a).trim() : l[t] = a + "px";
  }
  function Bf(l, t, a) {
    if (t != null && typeof t != "object")
      throw Error(d(62));
    if (l = l.style, a != null) {
      for (var e in a)
        !a.hasOwnProperty(e) || t != null && t.hasOwnProperty(e) || (e.indexOf("--") === 0 ? l.setProperty(e, "") : e === "float" ? l.cssFloat = "" : l[e] = "");
      for (var u in t)
        e = t[u], t.hasOwnProperty(u) && a[u] !== e && jf(l, u, e);
    } else
      for (var n in t)
        t.hasOwnProperty(n) && jf(l, n, t[n]);
  }
  function ei(l) {
    if (l.indexOf("-") === -1) return !1;
    switch (l) {
      case "annotation-xml":
      case "color-profile":
      case "font-face":
      case "font-face-src":
      case "font-face-uri":
      case "font-face-format":
      case "font-face-name":
      case "missing-glyph":
        return !1;
      default:
        return !0;
    }
  }
  var Fr = /* @__PURE__ */ new Map([
    ["acceptCharset", "accept-charset"],
    ["htmlFor", "for"],
    ["httpEquiv", "http-equiv"],
    ["crossOrigin", "crossorigin"],
    ["accentHeight", "accent-height"],
    ["alignmentBaseline", "alignment-baseline"],
    ["arabicForm", "arabic-form"],
    ["baselineShift", "baseline-shift"],
    ["capHeight", "cap-height"],
    ["clipPath", "clip-path"],
    ["clipRule", "clip-rule"],
    ["colorInterpolation", "color-interpolation"],
    ["colorInterpolationFilters", "color-interpolation-filters"],
    ["colorProfile", "color-profile"],
    ["colorRendering", "color-rendering"],
    ["dominantBaseline", "dominant-baseline"],
    ["enableBackground", "enable-background"],
    ["fillOpacity", "fill-opacity"],
    ["fillRule", "fill-rule"],
    ["floodColor", "flood-color"],
    ["floodOpacity", "flood-opacity"],
    ["fontFamily", "font-family"],
    ["fontSize", "font-size"],
    ["fontSizeAdjust", "font-size-adjust"],
    ["fontStretch", "font-stretch"],
    ["fontStyle", "font-style"],
    ["fontVariant", "font-variant"],
    ["fontWeight", "font-weight"],
    ["glyphName", "glyph-name"],
    ["glyphOrientationHorizontal", "glyph-orientation-horizontal"],
    ["glyphOrientationVertical", "glyph-orientation-vertical"],
    ["horizAdvX", "horiz-adv-x"],
    ["horizOriginX", "horiz-origin-x"],
    ["imageRendering", "image-rendering"],
    ["letterSpacing", "letter-spacing"],
    ["lightingColor", "lighting-color"],
    ["markerEnd", "marker-end"],
    ["markerMid", "marker-mid"],
    ["markerStart", "marker-start"],
    ["overlinePosition", "overline-position"],
    ["overlineThickness", "overline-thickness"],
    ["paintOrder", "paint-order"],
    ["panose-1", "panose-1"],
    ["pointerEvents", "pointer-events"],
    ["renderingIntent", "rendering-intent"],
    ["shapeRendering", "shape-rendering"],
    ["stopColor", "stop-color"],
    ["stopOpacity", "stop-opacity"],
    ["strikethroughPosition", "strikethrough-position"],
    ["strikethroughThickness", "strikethrough-thickness"],
    ["strokeDasharray", "stroke-dasharray"],
    ["strokeDashoffset", "stroke-dashoffset"],
    ["strokeLinecap", "stroke-linecap"],
    ["strokeLinejoin", "stroke-linejoin"],
    ["strokeMiterlimit", "stroke-miterlimit"],
    ["strokeOpacity", "stroke-opacity"],
    ["strokeWidth", "stroke-width"],
    ["textAnchor", "text-anchor"],
    ["textDecoration", "text-decoration"],
    ["textRendering", "text-rendering"],
    ["transformOrigin", "transform-origin"],
    ["underlinePosition", "underline-position"],
    ["underlineThickness", "underline-thickness"],
    ["unicodeBidi", "unicode-bidi"],
    ["unicodeRange", "unicode-range"],
    ["unitsPerEm", "units-per-em"],
    ["vAlphabetic", "v-alphabetic"],
    ["vHanging", "v-hanging"],
    ["vIdeographic", "v-ideographic"],
    ["vMathematical", "v-mathematical"],
    ["vectorEffect", "vector-effect"],
    ["vertAdvY", "vert-adv-y"],
    ["vertOriginX", "vert-origin-x"],
    ["vertOriginY", "vert-origin-y"],
    ["wordSpacing", "word-spacing"],
    ["writingMode", "writing-mode"],
    ["xmlnsXlink", "xmlns:xlink"],
    ["xHeight", "x-height"]
  ]), Ir = /^[\u0000-\u001F ]*j[\r\n\t]*a[\r\n\t]*v[\r\n\t]*a[\r\n\t]*s[\r\n\t]*c[\r\n\t]*r[\r\n\t]*i[\r\n\t]*p[\r\n\t]*t[\r\n\t]*:/i;
  function Hu(l) {
    return Ir.test("" + l) ? "javascript:throw new Error('React has blocked a javascript: URL as a security precaution.')" : l;
  }
  function qt() {
  }
  var ui = null;
  function ni(l) {
    return l = l.target || l.srcElement || window, l.correspondingUseElement && (l = l.correspondingUseElement), l.nodeType === 3 ? l.parentNode : l;
  }
  var $a = null, ka = null;
  function Yf(l) {
    var t = La(l);
    if (t && (l = t.stateNode)) {
      var a = l[$l] || null;
      l: switch (l = t.stateNode, t.type) {
        case "input":
          if (ti(
            l,
            a.value,
            a.defaultValue,
            a.defaultValue,
            a.checked,
            a.defaultChecked,
            a.type,
            a.name
          ), t = a.name, a.type === "radio" && t != null) {
            for (a = l; a.parentNode; ) a = a.parentNode;
            for (a = a.querySelectorAll(
              'input[name="' + yt(
                "" + t
              ) + '"][type="radio"]'
            ), t = 0; t < a.length; t++) {
              var e = a[t];
              if (e !== l && e.form === l.form) {
                var u = e[$l] || null;
                if (!u) throw Error(d(90));
                ti(
                  e,
                  u.value,
                  u.defaultValue,
                  u.defaultValue,
                  u.checked,
                  u.defaultChecked,
                  u.type,
                  u.name
                );
              }
            }
            for (t = 0; t < a.length; t++)
              e = a[t], e.form === l.form && Hf(e);
          }
          break l;
        case "textarea":
          Rf(l, a.value, a.defaultValue);
          break l;
        case "select":
          t = a.value, t != null && wa(l, !!a.multiple, t, !1);
      }
    }
  }
  var ii = !1;
  function Gf(l, t, a) {
    if (ii) return l(t, a);
    ii = !0;
    try {
      var e = l(t);
      return e;
    } finally {
      if (ii = !1, ($a !== null || ka !== null) && (pn(), $a && (t = $a, l = ka, ka = $a = null, Yf(t), l)))
        for (t = 0; t < l.length; t++) Yf(l[t]);
    }
  }
  function He(l, t) {
    var a = l.stateNode;
    if (a === null) return null;
    var e = a[$l] || null;
    if (e === null) return null;
    a = e[t];
    l: switch (t) {
      case "onClick":
      case "onClickCapture":
      case "onDoubleClick":
      case "onDoubleClickCapture":
      case "onMouseDown":
      case "onMouseDownCapture":
      case "onMouseMove":
      case "onMouseMoveCapture":
      case "onMouseUp":
      case "onMouseUpCapture":
      case "onMouseEnter":
        (e = !e.disabled) || (l = l.type, e = !(l === "button" || l === "input" || l === "select" || l === "textarea")), l = !e;
        break l;
      default:
        l = !1;
    }
    if (l) return null;
    if (a && typeof a != "function")
      throw Error(
        d(231, t, typeof a)
      );
    return a;
  }
  var jt = !(typeof window > "u" || typeof window.document > "u" || typeof window.document.createElement > "u"), ci = !1;
  if (jt)
    try {
      var Ce = {};
      Object.defineProperty(Ce, "passive", {
        get: function() {
          ci = !0;
        }
      }), window.addEventListener("test", Ce, Ce), window.removeEventListener("test", Ce, Ce);
    } catch {
      ci = !1;
    }
  var la = null, fi = null, Cu = null;
  function Xf() {
    if (Cu) return Cu;
    var l, t = fi, a = t.length, e, u = "value" in la ? la.value : la.textContent, n = u.length;
    for (l = 0; l < a && t[l] === u[l]; l++) ;
    var i = a - l;
    for (e = 1; e <= i && t[a - e] === u[n - e]; e++) ;
    return Cu = u.slice(l, 1 < e ? 1 - e : void 0);
  }
  function Ru(l) {
    var t = l.keyCode;
    return "charCode" in l ? (l = l.charCode, l === 0 && t === 13 && (l = 13)) : l = t, l === 10 && (l = 13), 32 <= l || l === 13 ? l : 0;
  }
  function qu() {
    return !0;
  }
  function Qf() {
    return !1;
  }
  function kl(l) {
    function t(a, e, u, n, i) {
      this._reactName = a, this._targetInst = u, this.type = e, this.nativeEvent = n, this.target = i, this.currentTarget = null;
      for (var c in l)
        l.hasOwnProperty(c) && (a = l[c], this[c] = a ? a(n) : n[c]);
      return this.isDefaultPrevented = (n.defaultPrevented != null ? n.defaultPrevented : n.returnValue === !1) ? qu : Qf, this.isPropagationStopped = Qf, this;
    }
    return R(t.prototype, {
      preventDefault: function() {
        this.defaultPrevented = !0;
        var a = this.nativeEvent;
        a && (a.preventDefault ? a.preventDefault() : typeof a.returnValue != "unknown" && (a.returnValue = !1), this.isDefaultPrevented = qu);
      },
      stopPropagation: function() {
        var a = this.nativeEvent;
        a && (a.stopPropagation ? a.stopPropagation() : typeof a.cancelBubble != "unknown" && (a.cancelBubble = !0), this.isPropagationStopped = qu);
      },
      persist: function() {
      },
      isPersistent: qu
    }), t;
  }
  var xa = {
    eventPhase: 0,
    bubbles: 0,
    cancelable: 0,
    timeStamp: function(l) {
      return l.timeStamp || Date.now();
    },
    defaultPrevented: 0,
    isTrusted: 0
  }, ju = kl(xa), Re = R({}, xa, { view: 0, detail: 0 }), Pr = kl(Re), si, oi, qe, Bu = R({}, Re, {
    screenX: 0,
    screenY: 0,
    clientX: 0,
    clientY: 0,
    pageX: 0,
    pageY: 0,
    ctrlKey: 0,
    shiftKey: 0,
    altKey: 0,
    metaKey: 0,
    getModifierState: ri,
    button: 0,
    buttons: 0,
    relatedTarget: function(l) {
      return l.relatedTarget === void 0 ? l.fromElement === l.srcElement ? l.toElement : l.fromElement : l.relatedTarget;
    },
    movementX: function(l) {
      return "movementX" in l ? l.movementX : (l !== qe && (qe && l.type === "mousemove" ? (si = l.screenX - qe.screenX, oi = l.screenY - qe.screenY) : oi = si = 0, qe = l), si);
    },
    movementY: function(l) {
      return "movementY" in l ? l.movementY : oi;
    }
  }), Zf = kl(Bu), l0 = R({}, Bu, { dataTransfer: 0 }), t0 = kl(l0), a0 = R({}, Re, { relatedTarget: 0 }), di = kl(a0), e0 = R({}, xa, {
    animationName: 0,
    elapsedTime: 0,
    pseudoElement: 0
  }), u0 = kl(e0), n0 = R({}, xa, {
    clipboardData: function(l) {
      return "clipboardData" in l ? l.clipboardData : window.clipboardData;
    }
  }), i0 = kl(n0), c0 = R({}, xa, { data: 0 }), Vf = kl(c0), f0 = {
    Esc: "Escape",
    Spacebar: " ",
    Left: "ArrowLeft",
    Up: "ArrowUp",
    Right: "ArrowRight",
    Down: "ArrowDown",
    Del: "Delete",
    Win: "OS",
    Menu: "ContextMenu",
    Apps: "ContextMenu",
    Scroll: "ScrollLock",
    MozPrintableKey: "Unidentified"
  }, s0 = {
    8: "Backspace",
    9: "Tab",
    12: "Clear",
    13: "Enter",
    16: "Shift",
    17: "Control",
    18: "Alt",
    19: "Pause",
    20: "CapsLock",
    27: "Escape",
    32: " ",
    33: "PageUp",
    34: "PageDown",
    35: "End",
    36: "Home",
    37: "ArrowLeft",
    38: "ArrowUp",
    39: "ArrowRight",
    40: "ArrowDown",
    45: "Insert",
    46: "Delete",
    112: "F1",
    113: "F2",
    114: "F3",
    115: "F4",
    116: "F5",
    117: "F6",
    118: "F7",
    119: "F8",
    120: "F9",
    121: "F10",
    122: "F11",
    123: "F12",
    144: "NumLock",
    145: "ScrollLock",
    224: "Meta"
  }, o0 = {
    Alt: "altKey",
    Control: "ctrlKey",
    Meta: "metaKey",
    Shift: "shiftKey"
  };
  function d0(l) {
    var t = this.nativeEvent;
    return t.getModifierState ? t.getModifierState(l) : (l = o0[l]) ? !!t[l] : !1;
  }
  function ri() {
    return d0;
  }
  var r0 = R({}, Re, {
    key: function(l) {
      if (l.key) {
        var t = f0[l.key] || l.key;
        if (t !== "Unidentified") return t;
      }
      return l.type === "keypress" ? (l = Ru(l), l === 13 ? "Enter" : String.fromCharCode(l)) : l.type === "keydown" || l.type === "keyup" ? s0[l.keyCode] || "Unidentified" : "";
    },
    code: 0,
    location: 0,
    ctrlKey: 0,
    shiftKey: 0,
    altKey: 0,
    metaKey: 0,
    repeat: 0,
    locale: 0,
    getModifierState: ri,
    charCode: function(l) {
      return l.type === "keypress" ? Ru(l) : 0;
    },
    keyCode: function(l) {
      return l.type === "keydown" || l.type === "keyup" ? l.keyCode : 0;
    },
    which: function(l) {
      return l.type === "keypress" ? Ru(l) : l.type === "keydown" || l.type === "keyup" ? l.keyCode : 0;
    }
  }), h0 = kl(r0), m0 = R({}, Bu, {
    pointerId: 0,
    width: 0,
    height: 0,
    pressure: 0,
    tangentialPressure: 0,
    tiltX: 0,
    tiltY: 0,
    twist: 0,
    pointerType: 0,
    isPrimary: 0
  }), Lf = kl(m0), y0 = R({}, Re, {
    touches: 0,
    targetTouches: 0,
    changedTouches: 0,
    altKey: 0,
    metaKey: 0,
    ctrlKey: 0,
    shiftKey: 0,
    getModifierState: ri
  }), v0 = kl(y0), g0 = R({}, xa, {
    propertyName: 0,
    elapsedTime: 0,
    pseudoElement: 0
  }), S0 = kl(g0), b0 = R({}, Bu, {
    deltaX: function(l) {
      return "deltaX" in l ? l.deltaX : "wheelDeltaX" in l ? -l.wheelDeltaX : 0;
    },
    deltaY: function(l) {
      return "deltaY" in l ? l.deltaY : "wheelDeltaY" in l ? -l.wheelDeltaY : "wheelDelta" in l ? -l.wheelDelta : 0;
    },
    deltaZ: 0,
    deltaMode: 0
  }), p0 = kl(b0), z0 = R({}, xa, {
    newState: 0,
    oldState: 0
  }), T0 = kl(z0), E0 = [9, 13, 27, 32], hi = jt && "CompositionEvent" in window, je = null;
  jt && "documentMode" in document && (je = document.documentMode);
  var A0 = jt && "TextEvent" in window && !je, Kf = jt && (!hi || je && 8 < je && 11 >= je), Jf = " ", wf = !1;
  function Wf(l, t) {
    switch (l) {
      case "keyup":
        return E0.indexOf(t.keyCode) !== -1;
      case "keydown":
        return t.keyCode !== 229;
      case "keypress":
      case "mousedown":
      case "focusout":
        return !0;
      default:
        return !1;
    }
  }
  function $f(l) {
    return l = l.detail, typeof l == "object" && "data" in l ? l.data : null;
  }
  var Fa = !1;
  function _0(l, t) {
    switch (l) {
      case "compositionend":
        return $f(t);
      case "keypress":
        return t.which !== 32 ? null : (wf = !0, Jf);
      case "textInput":
        return l = t.data, l === Jf && wf ? null : l;
      default:
        return null;
    }
  }
  function x0(l, t) {
    if (Fa)
      return l === "compositionend" || !hi && Wf(l, t) ? (l = Xf(), Cu = fi = la = null, Fa = !1, l) : null;
    switch (l) {
      case "paste":
        return null;
      case "keypress":
        if (!(t.ctrlKey || t.altKey || t.metaKey) || t.ctrlKey && t.altKey) {
          if (t.char && 1 < t.char.length)
            return t.char;
          if (t.which) return String.fromCharCode(t.which);
        }
        return null;
      case "compositionend":
        return Kf && t.locale !== "ko" ? null : t.data;
      default:
        return null;
    }
  }
  var O0 = {
    color: !0,
    date: !0,
    datetime: !0,
    "datetime-local": !0,
    email: !0,
    month: !0,
    number: !0,
    password: !0,
    range: !0,
    search: !0,
    tel: !0,
    text: !0,
    time: !0,
    url: !0,
    week: !0
  };
  function kf(l) {
    var t = l && l.nodeName && l.nodeName.toLowerCase();
    return t === "input" ? !!O0[l.type] : t === "textarea";
  }
  function Ff(l, t, a, e) {
    $a ? ka ? ka.push(e) : ka = [e] : $a = e, t = On(t, "onChange"), 0 < t.length && (a = new ju(
      "onChange",
      "change",
      null,
      a,
      e
    ), l.push({ event: a, listeners: t }));
  }
  var Be = null, Ye = null;
  function M0(l) {
    Rd(l, 0);
  }
  function Yu(l) {
    var t = Ne(l);
    if (Hf(t)) return l;
  }
  function If(l, t) {
    if (l === "change") return t;
  }
  var Pf = !1;
  if (jt) {
    var mi;
    if (jt) {
      var yi = "oninput" in document;
      if (!yi) {
        var ls = document.createElement("div");
        ls.setAttribute("oninput", "return;"), yi = typeof ls.oninput == "function";
      }
      mi = yi;
    } else mi = !1;
    Pf = mi && (!document.documentMode || 9 < document.documentMode);
  }
  function ts() {
    Be && (Be.detachEvent("onpropertychange", as), Ye = Be = null);
  }
  function as(l) {
    if (l.propertyName === "value" && Yu(Ye)) {
      var t = [];
      Ff(
        t,
        Ye,
        l,
        ni(l)
      ), Gf(M0, t);
    }
  }
  function D0(l, t, a) {
    l === "focusin" ? (ts(), Be = t, Ye = a, Be.attachEvent("onpropertychange", as)) : l === "focusout" && ts();
  }
  function U0(l) {
    if (l === "selectionchange" || l === "keyup" || l === "keydown")
      return Yu(Ye);
  }
  function N0(l, t) {
    if (l === "click") return Yu(t);
  }
  function H0(l, t) {
    if (l === "input" || l === "change")
      return Yu(t);
  }
  function C0(l, t) {
    return l === t && (l !== 0 || 1 / l === 1 / t) || l !== l && t !== t;
  }
  var ct = typeof Object.is == "function" ? Object.is : C0;
  function Ge(l, t) {
    if (ct(l, t)) return !0;
    if (typeof l != "object" || l === null || typeof t != "object" || t === null)
      return !1;
    var a = Object.keys(l), e = Object.keys(t);
    if (a.length !== e.length) return !1;
    for (e = 0; e < a.length; e++) {
      var u = a[e];
      if (!Jn.call(t, u) || !ct(l[u], t[u]))
        return !1;
    }
    return !0;
  }
  function es(l) {
    for (; l && l.firstChild; ) l = l.firstChild;
    return l;
  }
  function us(l, t) {
    var a = es(l);
    l = 0;
    for (var e; a; ) {
      if (a.nodeType === 3) {
        if (e = l + a.textContent.length, l <= t && e >= t)
          return { node: a, offset: t - l };
        l = e;
      }
      l: {
        for (; a; ) {
          if (a.nextSibling) {
            a = a.nextSibling;
            break l;
          }
          a = a.parentNode;
        }
        a = void 0;
      }
      a = es(a);
    }
  }
  function ns(l, t) {
    return l && t ? l === t ? !0 : l && l.nodeType === 3 ? !1 : t && t.nodeType === 3 ? ns(l, t.parentNode) : "contains" in l ? l.contains(t) : l.compareDocumentPosition ? !!(l.compareDocumentPosition(t) & 16) : !1 : !1;
  }
  function is(l) {
    l = l != null && l.ownerDocument != null && l.ownerDocument.defaultView != null ? l.ownerDocument.defaultView : window;
    for (var t = Nu(l.document); t instanceof l.HTMLIFrameElement; ) {
      try {
        var a = typeof t.contentWindow.location.href == "string";
      } catch {
        a = !1;
      }
      if (a) l = t.contentWindow;
      else break;
      t = Nu(l.document);
    }
    return t;
  }
  function vi(l) {
    var t = l && l.nodeName && l.nodeName.toLowerCase();
    return t && (t === "input" && (l.type === "text" || l.type === "search" || l.type === "tel" || l.type === "url" || l.type === "password") || t === "textarea" || l.contentEditable === "true");
  }
  var R0 = jt && "documentMode" in document && 11 >= document.documentMode, Ia = null, gi = null, Xe = null, Si = !1;
  function cs(l, t, a) {
    var e = a.window === a ? a.document : a.nodeType === 9 ? a : a.ownerDocument;
    Si || Ia == null || Ia !== Nu(e) || (e = Ia, "selectionStart" in e && vi(e) ? e = { start: e.selectionStart, end: e.selectionEnd } : (e = (e.ownerDocument && e.ownerDocument.defaultView || window).getSelection(), e = {
      anchorNode: e.anchorNode,
      anchorOffset: e.anchorOffset,
      focusNode: e.focusNode,
      focusOffset: e.focusOffset
    }), Xe && Ge(Xe, e) || (Xe = e, e = On(gi, "onSelect"), 0 < e.length && (t = new ju(
      "onSelect",
      "select",
      null,
      t,
      a
    ), l.push({ event: t, listeners: e }), t.target = Ia)));
  }
  function Oa(l, t) {
    var a = {};
    return a[l.toLowerCase()] = t.toLowerCase(), a["Webkit" + l] = "webkit" + t, a["Moz" + l] = "moz" + t, a;
  }
  var Pa = {
    animationend: Oa("Animation", "AnimationEnd"),
    animationiteration: Oa("Animation", "AnimationIteration"),
    animationstart: Oa("Animation", "AnimationStart"),
    transitionrun: Oa("Transition", "TransitionRun"),
    transitionstart: Oa("Transition", "TransitionStart"),
    transitioncancel: Oa("Transition", "TransitionCancel"),
    transitionend: Oa("Transition", "TransitionEnd")
  }, bi = {}, fs = {};
  jt && (fs = document.createElement("div").style, "AnimationEvent" in window || (delete Pa.animationend.animation, delete Pa.animationiteration.animation, delete Pa.animationstart.animation), "TransitionEvent" in window || delete Pa.transitionend.transition);
  function Ma(l) {
    if (bi[l]) return bi[l];
    if (!Pa[l]) return l;
    var t = Pa[l], a;
    for (a in t)
      if (t.hasOwnProperty(a) && a in fs)
        return bi[l] = t[a];
    return l;
  }
  var ss = Ma("animationend"), os = Ma("animationiteration"), ds = Ma("animationstart"), q0 = Ma("transitionrun"), j0 = Ma("transitionstart"), B0 = Ma("transitioncancel"), rs = Ma("transitionend"), hs = /* @__PURE__ */ new Map(), pi = "abort auxClick beforeToggle cancel canPlay canPlayThrough click close contextMenu copy cut drag dragEnd dragEnter dragExit dragLeave dragOver dragStart drop durationChange emptied encrypted ended error gotPointerCapture input invalid keyDown keyPress keyUp load loadedData loadedMetadata loadStart lostPointerCapture mouseDown mouseMove mouseOut mouseOver mouseUp paste pause play playing pointerCancel pointerDown pointerMove pointerOut pointerOver pointerUp progress rateChange reset resize seeked seeking stalled submit suspend timeUpdate touchCancel touchEnd touchStart volumeChange scroll toggle touchMove waiting wheel".split(
    " "
  );
  pi.push("scrollEnd");
  function _t(l, t) {
    hs.set(l, t), _a(t, [l]);
  }
  var Gu = typeof reportError == "function" ? reportError : function(l) {
    if (typeof window == "object" && typeof window.ErrorEvent == "function") {
      var t = new window.ErrorEvent("error", {
        bubbles: !0,
        cancelable: !0,
        message: typeof l == "object" && l !== null && typeof l.message == "string" ? String(l.message) : String(l),
        error: l
      });
      if (!window.dispatchEvent(t)) return;
    } else if (typeof process == "object" && typeof process.emit == "function") {
      process.emit("uncaughtException", l);
      return;
    }
    console.error(l);
  }, vt = [], le = 0, zi = 0;
  function Xu() {
    for (var l = le, t = zi = le = 0; t < l; ) {
      var a = vt[t];
      vt[t++] = null;
      var e = vt[t];
      vt[t++] = null;
      var u = vt[t];
      vt[t++] = null;
      var n = vt[t];
      if (vt[t++] = null, e !== null && u !== null) {
        var i = e.pending;
        i === null ? u.next = u : (u.next = i.next, i.next = u), e.pending = u;
      }
      n !== 0 && ms(a, u, n);
    }
  }
  function Qu(l, t, a, e) {
    vt[le++] = l, vt[le++] = t, vt[le++] = a, vt[le++] = e, zi |= e, l.lanes |= e, l = l.alternate, l !== null && (l.lanes |= e);
  }
  function Ti(l, t, a, e) {
    return Qu(l, t, a, e), Zu(l);
  }
  function Da(l, t) {
    return Qu(l, null, null, t), Zu(l);
  }
  function ms(l, t, a) {
    l.lanes |= a;
    var e = l.alternate;
    e !== null && (e.lanes |= a);
    for (var u = !1, n = l.return; n !== null; )
      n.childLanes |= a, e = n.alternate, e !== null && (e.childLanes |= a), n.tag === 22 && (l = n.stateNode, l === null || l._visibility & 1 || (u = !0)), l = n, n = n.return;
    return l.tag === 3 ? (n = l.stateNode, u && t !== null && (u = 31 - it(a), l = n.hiddenUpdates, e = l[u], e === null ? l[u] = [t] : e.push(t), t.lane = a | 536870912), n) : null;
  }
  function Zu(l) {
    if (50 < fu)
      throw fu = 0, Nc = null, Error(d(185));
    for (var t = l.return; t !== null; )
      l = t, t = l.return;
    return l.tag === 3 ? l.stateNode : null;
  }
  var te = {};
  function Y0(l, t, a, e) {
    this.tag = l, this.key = a, this.sibling = this.child = this.return = this.stateNode = this.type = this.elementType = null, this.index = 0, this.refCleanup = this.ref = null, this.pendingProps = t, this.dependencies = this.memoizedState = this.updateQueue = this.memoizedProps = null, this.mode = e, this.subtreeFlags = this.flags = 0, this.deletions = null, this.childLanes = this.lanes = 0, this.alternate = null;
  }
  function ft(l, t, a, e) {
    return new Y0(l, t, a, e);
  }
  function Ei(l) {
    return l = l.prototype, !(!l || !l.isReactComponent);
  }
  function Bt(l, t) {
    var a = l.alternate;
    return a === null ? (a = ft(
      l.tag,
      t,
      l.key,
      l.mode
    ), a.elementType = l.elementType, a.type = l.type, a.stateNode = l.stateNode, a.alternate = l, l.alternate = a) : (a.pendingProps = t, a.type = l.type, a.flags = 0, a.subtreeFlags = 0, a.deletions = null), a.flags = l.flags & 65011712, a.childLanes = l.childLanes, a.lanes = l.lanes, a.child = l.child, a.memoizedProps = l.memoizedProps, a.memoizedState = l.memoizedState, a.updateQueue = l.updateQueue, t = l.dependencies, a.dependencies = t === null ? null : { lanes: t.lanes, firstContext: t.firstContext }, a.sibling = l.sibling, a.index = l.index, a.ref = l.ref, a.refCleanup = l.refCleanup, a;
  }
  function ys(l, t) {
    l.flags &= 65011714;
    var a = l.alternate;
    return a === null ? (l.childLanes = 0, l.lanes = t, l.child = null, l.subtreeFlags = 0, l.memoizedProps = null, l.memoizedState = null, l.updateQueue = null, l.dependencies = null, l.stateNode = null) : (l.childLanes = a.childLanes, l.lanes = a.lanes, l.child = a.child, l.subtreeFlags = 0, l.deletions = null, l.memoizedProps = a.memoizedProps, l.memoizedState = a.memoizedState, l.updateQueue = a.updateQueue, l.type = a.type, t = a.dependencies, l.dependencies = t === null ? null : {
      lanes: t.lanes,
      firstContext: t.firstContext
    }), l;
  }
  function Vu(l, t, a, e, u, n) {
    var i = 0;
    if (e = l, typeof l == "function") Ei(l) && (i = 1);
    else if (typeof l == "string")
      i = Vh(
        l,
        a,
        U.current
      ) ? 26 : l === "html" || l === "head" || l === "body" ? 27 : 5;
    else
      l: switch (l) {
        case Gl:
          return l = ft(31, a, t, u), l.elementType = Gl, l.lanes = n, l;
        case El:
          return Ua(a.children, u, n, t);
        case I:
          i = 8, u |= 24;
          break;
        case $:
          return l = ft(12, a, t, u | 2), l.elementType = $, l.lanes = n, l;
        case Jl:
          return l = ft(13, a, t, u), l.elementType = Jl, l.lanes = n, l;
        case ql:
          return l = ft(19, a, t, u), l.elementType = ql, l.lanes = n, l;
        default:
          if (typeof l == "object" && l !== null)
            switch (l.$$typeof) {
              case X:
                i = 10;
                break l;
              case W:
                i = 9;
                break l;
              case pl:
                i = 11;
                break l;
              case F:
                i = 14;
                break l;
              case Yl:
                i = 16, e = null;
                break l;
            }
          i = 29, a = Error(
            d(130, l === null ? "null" : typeof l, "")
          ), e = null;
      }
    return t = ft(i, a, t, u), t.elementType = l, t.type = e, t.lanes = n, t;
  }
  function Ua(l, t, a, e) {
    return l = ft(7, l, e, t), l.lanes = a, l;
  }
  function Ai(l, t, a) {
    return l = ft(6, l, null, t), l.lanes = a, l;
  }
  function vs(l) {
    var t = ft(18, null, null, 0);
    return t.stateNode = l, t;
  }
  function _i(l, t, a) {
    return t = ft(
      4,
      l.children !== null ? l.children : [],
      l.key,
      t
    ), t.lanes = a, t.stateNode = {
      containerInfo: l.containerInfo,
      pendingChildren: null,
      implementation: l.implementation
    }, t;
  }
  var gs = /* @__PURE__ */ new WeakMap();
  function gt(l, t) {
    if (typeof l == "object" && l !== null) {
      var a = gs.get(l);
      return a !== void 0 ? a : (t = {
        value: l,
        source: t,
        stack: vf(t)
      }, gs.set(l, t), t);
    }
    return {
      value: l,
      source: t,
      stack: vf(t)
    };
  }
  var ae = [], ee = 0, Lu = null, Qe = 0, St = [], bt = 0, ta = null, Dt = 1, Ut = "";
  function Yt(l, t) {
    ae[ee++] = Qe, ae[ee++] = Lu, Lu = l, Qe = t;
  }
  function Ss(l, t, a) {
    St[bt++] = Dt, St[bt++] = Ut, St[bt++] = ta, ta = l;
    var e = Dt;
    l = Ut;
    var u = 32 - it(e) - 1;
    e &= ~(1 << u), a += 1;
    var n = 32 - it(t) + u;
    if (30 < n) {
      var i = u - u % 5;
      n = (e & (1 << i) - 1).toString(32), e >>= i, u -= i, Dt = 1 << 32 - it(t) + u | a << u | e, Ut = n + l;
    } else
      Dt = 1 << n | a << u | e, Ut = l;
  }
  function xi(l) {
    l.return !== null && (Yt(l, 1), Ss(l, 1, 0));
  }
  function Oi(l) {
    for (; l === Lu; )
      Lu = ae[--ee], ae[ee] = null, Qe = ae[--ee], ae[ee] = null;
    for (; l === ta; )
      ta = St[--bt], St[bt] = null, Ut = St[--bt], St[bt] = null, Dt = St[--bt], St[bt] = null;
  }
  function bs(l, t) {
    St[bt++] = Dt, St[bt++] = Ut, St[bt++] = ta, Dt = t.id, Ut = t.overflow, ta = l;
  }
  var Zl = null, gl = null, nl = !1, aa = null, pt = !1, Mi = Error(d(519));
  function ea(l) {
    var t = Error(
      d(
        418,
        1 < arguments.length && arguments[1] !== void 0 && arguments[1] ? "text" : "HTML",
        ""
      )
    );
    throw Ze(gt(t, l)), Mi;
  }
  function ps(l) {
    var t = l.stateNode, a = l.type, e = l.memoizedProps;
    switch (t[Ql] = l, t[$l] = e, a) {
      case "dialog":
        ll("cancel", t), ll("close", t);
        break;
      case "iframe":
      case "object":
      case "embed":
        ll("load", t);
        break;
      case "video":
      case "audio":
        for (a = 0; a < ou.length; a++)
          ll(ou[a], t);
        break;
      case "source":
        ll("error", t);
        break;
      case "img":
      case "image":
      case "link":
        ll("error", t), ll("load", t);
        break;
      case "details":
        ll("toggle", t);
        break;
      case "input":
        ll("invalid", t), Cf(
          t,
          e.value,
          e.defaultValue,
          e.checked,
          e.defaultChecked,
          e.type,
          e.name,
          !0
        );
        break;
      case "select":
        ll("invalid", t);
        break;
      case "textarea":
        ll("invalid", t), qf(t, e.value, e.defaultValue, e.children);
    }
    a = e.children, typeof a != "string" && typeof a != "number" && typeof a != "bigint" || t.textContent === "" + a || e.suppressHydrationWarning === !0 || Yd(t.textContent, a) ? (e.popover != null && (ll("beforetoggle", t), ll("toggle", t)), e.onScroll != null && ll("scroll", t), e.onScrollEnd != null && ll("scrollend", t), e.onClick != null && (t.onclick = qt), t = !0) : t = !1, t || ea(l, !0);
  }
  function zs(l) {
    for (Zl = l.return; Zl; )
      switch (Zl.tag) {
        case 5:
        case 31:
        case 13:
          pt = !1;
          return;
        case 27:
        case 3:
          pt = !0;
          return;
        default:
          Zl = Zl.return;
      }
  }
  function ue(l) {
    if (l !== Zl) return !1;
    if (!nl) return zs(l), nl = !0, !1;
    var t = l.tag, a;
    if ((a = t !== 3 && t !== 27) && ((a = t === 5) && (a = l.type, a = !(a !== "form" && a !== "button") || Jc(l.type, l.memoizedProps)), a = !a), a && gl && ea(l), zs(l), t === 13) {
      if (l = l.memoizedState, l = l !== null ? l.dehydrated : null, !l) throw Error(d(317));
      gl = wd(l);
    } else if (t === 31) {
      if (l = l.memoizedState, l = l !== null ? l.dehydrated : null, !l) throw Error(d(317));
      gl = wd(l);
    } else
      t === 27 ? (t = gl, ga(l.type) ? (l = Fc, Fc = null, gl = l) : gl = t) : gl = Zl ? Tt(l.stateNode.nextSibling) : null;
    return !0;
  }
  function Na() {
    gl = Zl = null, nl = !1;
  }
  function Di() {
    var l = aa;
    return l !== null && (lt === null ? lt = l : lt.push.apply(
      lt,
      l
    ), aa = null), l;
  }
  function Ze(l) {
    aa === null ? aa = [l] : aa.push(l);
  }
  var Ui = o(null), Ha = null, Gt = null;
  function ua(l, t, a) {
    O(Ui, t._currentValue), t._currentValue = a;
  }
  function Xt(l) {
    l._currentValue = Ui.current, T(Ui);
  }
  function Ni(l, t, a) {
    for (; l !== null; ) {
      var e = l.alternate;
      if ((l.childLanes & t) !== t ? (l.childLanes |= t, e !== null && (e.childLanes |= t)) : e !== null && (e.childLanes & t) !== t && (e.childLanes |= t), l === a) break;
      l = l.return;
    }
  }
  function Hi(l, t, a, e) {
    var u = l.child;
    for (u !== null && (u.return = l); u !== null; ) {
      var n = u.dependencies;
      if (n !== null) {
        var i = u.child;
        n = n.firstContext;
        l: for (; n !== null; ) {
          var c = n;
          n = u;
          for (var f = 0; f < t.length; f++)
            if (c.context === t[f]) {
              n.lanes |= a, c = n.alternate, c !== null && (c.lanes |= a), Ni(
                n.return,
                a,
                l
              ), e || (i = null);
              break l;
            }
          n = c.next;
        }
      } else if (u.tag === 18) {
        if (i = u.return, i === null) throw Error(d(341));
        i.lanes |= a, n = i.alternate, n !== null && (n.lanes |= a), Ni(i, a, l), i = null;
      } else i = u.child;
      if (i !== null) i.return = u;
      else
        for (i = u; i !== null; ) {
          if (i === l) {
            i = null;
            break;
          }
          if (u = i.sibling, u !== null) {
            u.return = i.return, i = u;
            break;
          }
          i = i.return;
        }
      u = i;
    }
  }
  function ne(l, t, a, e) {
    l = null;
    for (var u = t, n = !1; u !== null; ) {
      if (!n) {
        if ((u.flags & 524288) !== 0) n = !0;
        else if ((u.flags & 262144) !== 0) break;
      }
      if (u.tag === 10) {
        var i = u.alternate;
        if (i === null) throw Error(d(387));
        if (i = i.memoizedProps, i !== null) {
          var c = u.type;
          ct(u.pendingProps.value, i.value) || (l !== null ? l.push(c) : l = [c]);
        }
      } else if (u === il.current) {
        if (i = u.alternate, i === null) throw Error(d(387));
        i.memoizedState.memoizedState !== u.memoizedState.memoizedState && (l !== null ? l.push(yu) : l = [yu]);
      }
      u = u.return;
    }
    l !== null && Hi(
      t,
      l,
      a,
      e
    ), t.flags |= 262144;
  }
  function Ku(l) {
    for (l = l.firstContext; l !== null; ) {
      if (!ct(
        l.context._currentValue,
        l.memoizedValue
      ))
        return !0;
      l = l.next;
    }
    return !1;
  }
  function Ca(l) {
    Ha = l, Gt = null, l = l.dependencies, l !== null && (l.firstContext = null);
  }
  function Vl(l) {
    return Ts(Ha, l);
  }
  function Ju(l, t) {
    return Ha === null && Ca(l), Ts(l, t);
  }
  function Ts(l, t) {
    var a = t._currentValue;
    if (t = { context: t, memoizedValue: a, next: null }, Gt === null) {
      if (l === null) throw Error(d(308));
      Gt = t, l.dependencies = { lanes: 0, firstContext: t }, l.flags |= 524288;
    } else Gt = Gt.next = t;
    return a;
  }
  var G0 = typeof AbortController < "u" ? AbortController : function() {
    var l = [], t = this.signal = {
      aborted: !1,
      addEventListener: function(a, e) {
        l.push(e);
      }
    };
    this.abort = function() {
      t.aborted = !0, l.forEach(function(a) {
        return a();
      });
    };
  }, X0 = x.unstable_scheduleCallback, Q0 = x.unstable_NormalPriority, Dl = {
    $$typeof: X,
    Consumer: null,
    Provider: null,
    _currentValue: null,
    _currentValue2: null,
    _threadCount: 0
  };
  function Ci() {
    return {
      controller: new G0(),
      data: /* @__PURE__ */ new Map(),
      refCount: 0
    };
  }
  function Ve(l) {
    l.refCount--, l.refCount === 0 && X0(Q0, function() {
      l.controller.abort();
    });
  }
  var Le = null, Ri = 0, ie = 0, ce = null;
  function Z0(l, t) {
    if (Le === null) {
      var a = Le = [];
      Ri = 0, ie = Bc(), ce = {
        status: "pending",
        value: void 0,
        then: function(e) {
          a.push(e);
        }
      };
    }
    return Ri++, t.then(Es, Es), t;
  }
  function Es() {
    if (--Ri === 0 && Le !== null) {
      ce !== null && (ce.status = "fulfilled");
      var l = Le;
      Le = null, ie = 0, ce = null;
      for (var t = 0; t < l.length; t++) (0, l[t])();
    }
  }
  function V0(l, t) {
    var a = [], e = {
      status: "pending",
      value: null,
      reason: null,
      then: function(u) {
        a.push(u);
      }
    };
    return l.then(
      function() {
        e.status = "fulfilled", e.value = t;
        for (var u = 0; u < a.length; u++) (0, a[u])(t);
      },
      function(u) {
        for (e.status = "rejected", e.reason = u, u = 0; u < a.length; u++)
          (0, a[u])(void 0);
      }
    ), e;
  }
  var As = S.S;
  S.S = function(l, t) {
    fd = ut(), typeof t == "object" && t !== null && typeof t.then == "function" && Z0(l, t), As !== null && As(l, t);
  };
  var Ra = o(null);
  function qi() {
    var l = Ra.current;
    return l !== null ? l : vl.pooledCache;
  }
  function wu(l, t) {
    t === null ? O(Ra, Ra.current) : O(Ra, t.pool);
  }
  function _s() {
    var l = qi();
    return l === null ? null : { parent: Dl._currentValue, pool: l };
  }
  var fe = Error(d(460)), ji = Error(d(474)), Wu = Error(d(542)), $u = { then: function() {
  } };
  function xs(l) {
    return l = l.status, l === "fulfilled" || l === "rejected";
  }
  function Os(l, t, a) {
    switch (a = l[a], a === void 0 ? l.push(t) : a !== t && (t.then(qt, qt), t = a), t.status) {
      case "fulfilled":
        return t.value;
      case "rejected":
        throw l = t.reason, Ds(l), l;
      default:
        if (typeof t.status == "string") t.then(qt, qt);
        else {
          if (l = vl, l !== null && 100 < l.shellSuspendCounter)
            throw Error(d(482));
          l = t, l.status = "pending", l.then(
            function(e) {
              if (t.status === "pending") {
                var u = t;
                u.status = "fulfilled", u.value = e;
              }
            },
            function(e) {
              if (t.status === "pending") {
                var u = t;
                u.status = "rejected", u.reason = e;
              }
            }
          );
        }
        switch (t.status) {
          case "fulfilled":
            return t.value;
          case "rejected":
            throw l = t.reason, Ds(l), l;
        }
        throw ja = t, fe;
    }
  }
  function qa(l) {
    try {
      var t = l._init;
      return t(l._payload);
    } catch (a) {
      throw a !== null && typeof a == "object" && typeof a.then == "function" ? (ja = a, fe) : a;
    }
  }
  var ja = null;
  function Ms() {
    if (ja === null) throw Error(d(459));
    var l = ja;
    return ja = null, l;
  }
  function Ds(l) {
    if (l === fe || l === Wu)
      throw Error(d(483));
  }
  var se = null, Ke = 0;
  function ku(l) {
    var t = Ke;
    return Ke += 1, se === null && (se = []), Os(se, l, t);
  }
  function Je(l, t) {
    t = t.props.ref, l.ref = t !== void 0 ? t : null;
  }
  function Fu(l, t) {
    throw t.$$typeof === G ? Error(d(525)) : (l = Object.prototype.toString.call(t), Error(
      d(
        31,
        l === "[object Object]" ? "object with keys {" + Object.keys(t).join(", ") + "}" : l
      )
    ));
  }
  function Us(l) {
    function t(r, s) {
      if (l) {
        var h = r.deletions;
        h === null ? (r.deletions = [s], r.flags |= 16) : h.push(s);
      }
    }
    function a(r, s) {
      if (!l) return null;
      for (; s !== null; )
        t(r, s), s = s.sibling;
      return null;
    }
    function e(r) {
      for (var s = /* @__PURE__ */ new Map(); r !== null; )
        r.key !== null ? s.set(r.key, r) : s.set(r.index, r), r = r.sibling;
      return s;
    }
    function u(r, s) {
      return r = Bt(r, s), r.index = 0, r.sibling = null, r;
    }
    function n(r, s, h) {
      return r.index = h, l ? (h = r.alternate, h !== null ? (h = h.index, h < s ? (r.flags |= 67108866, s) : h) : (r.flags |= 67108866, s)) : (r.flags |= 1048576, s);
    }
    function i(r) {
      return l && r.alternate === null && (r.flags |= 67108866), r;
    }
    function c(r, s, h, p) {
      return s === null || s.tag !== 6 ? (s = Ai(h, r.mode, p), s.return = r, s) : (s = u(s, h), s.return = r, s);
    }
    function f(r, s, h, p) {
      var q = h.type;
      return q === El ? g(
        r,
        s,
        h.props.children,
        p,
        h.key
      ) : s !== null && (s.elementType === q || typeof q == "object" && q !== null && q.$$typeof === Yl && qa(q) === s.type) ? (s = u(s, h.props), Je(s, h), s.return = r, s) : (s = Vu(
        h.type,
        h.key,
        h.props,
        null,
        r.mode,
        p
      ), Je(s, h), s.return = r, s);
    }
    function m(r, s, h, p) {
      return s === null || s.tag !== 4 || s.stateNode.containerInfo !== h.containerInfo || s.stateNode.implementation !== h.implementation ? (s = _i(h, r.mode, p), s.return = r, s) : (s = u(s, h.children || []), s.return = r, s);
    }
    function g(r, s, h, p, q) {
      return s === null || s.tag !== 7 ? (s = Ua(
        h,
        r.mode,
        p,
        q
      ), s.return = r, s) : (s = u(s, h), s.return = r, s);
    }
    function E(r, s, h) {
      if (typeof s == "string" && s !== "" || typeof s == "number" || typeof s == "bigint")
        return s = Ai(
          "" + s,
          r.mode,
          h
        ), s.return = r, s;
      if (typeof s == "object" && s !== null) {
        switch (s.$$typeof) {
          case bl:
            return h = Vu(
              s.type,
              s.key,
              s.props,
              null,
              r.mode,
              h
            ), Je(h, s), h.return = r, h;
          case ol:
            return s = _i(
              s,
              r.mode,
              h
            ), s.return = r, s;
          case Yl:
            return s = qa(s), E(r, s, h);
        }
        if (et(s) || Cl(s))
          return s = Ua(
            s,
            r.mode,
            h,
            null
          ), s.return = r, s;
        if (typeof s.then == "function")
          return E(r, ku(s), h);
        if (s.$$typeof === X)
          return E(
            r,
            Ju(r, s),
            h
          );
        Fu(r, s);
      }
      return null;
    }
    function y(r, s, h, p) {
      var q = s !== null ? s.key : null;
      if (typeof h == "string" && h !== "" || typeof h == "number" || typeof h == "bigint")
        return q !== null ? null : c(r, s, "" + h, p);
      if (typeof h == "object" && h !== null) {
        switch (h.$$typeof) {
          case bl:
            return h.key === q ? f(r, s, h, p) : null;
          case ol:
            return h.key === q ? m(r, s, h, p) : null;
          case Yl:
            return h = qa(h), y(r, s, h, p);
        }
        if (et(h) || Cl(h))
          return q !== null ? null : g(r, s, h, p, null);
        if (typeof h.then == "function")
          return y(
            r,
            s,
            ku(h),
            p
          );
        if (h.$$typeof === X)
          return y(
            r,
            s,
            Ju(r, h),
            p
          );
        Fu(r, h);
      }
      return null;
    }
    function v(r, s, h, p, q) {
      if (typeof p == "string" && p !== "" || typeof p == "number" || typeof p == "bigint")
        return r = r.get(h) || null, c(s, r, "" + p, q);
      if (typeof p == "object" && p !== null) {
        switch (p.$$typeof) {
          case bl:
            return r = r.get(
              p.key === null ? h : p.key
            ) || null, f(s, r, p, q);
          case ol:
            return r = r.get(
              p.key === null ? h : p.key
            ) || null, m(s, r, p, q);
          case Yl:
            return p = qa(p), v(
              r,
              s,
              h,
              p,
              q
            );
        }
        if (et(p) || Cl(p))
          return r = r.get(h) || null, g(s, r, p, q, null);
        if (typeof p.then == "function")
          return v(
            r,
            s,
            h,
            ku(p),
            q
          );
        if (p.$$typeof === X)
          return v(
            r,
            s,
            h,
            Ju(s, p),
            q
          );
        Fu(s, p);
      }
      return null;
    }
    function N(r, s, h, p) {
      for (var q = null, cl = null, C = s, w = s = 0, el = null; C !== null && w < h.length; w++) {
        C.index > w ? (el = C, C = null) : el = C.sibling;
        var fl = y(
          r,
          C,
          h[w],
          p
        );
        if (fl === null) {
          C === null && (C = el);
          break;
        }
        l && C && fl.alternate === null && t(r, C), s = n(fl, s, w), cl === null ? q = fl : cl.sibling = fl, cl = fl, C = el;
      }
      if (w === h.length)
        return a(r, C), nl && Yt(r, w), q;
      if (C === null) {
        for (; w < h.length; w++)
          C = E(r, h[w], p), C !== null && (s = n(
            C,
            s,
            w
          ), cl === null ? q = C : cl.sibling = C, cl = C);
        return nl && Yt(r, w), q;
      }
      for (C = e(C); w < h.length; w++)
        el = v(
          C,
          r,
          w,
          h[w],
          p
        ), el !== null && (l && el.alternate !== null && C.delete(
          el.key === null ? w : el.key
        ), s = n(
          el,
          s,
          w
        ), cl === null ? q = el : cl.sibling = el, cl = el);
      return l && C.forEach(function(Ta) {
        return t(r, Ta);
      }), nl && Yt(r, w), q;
    }
    function j(r, s, h, p) {
      if (h == null) throw Error(d(151));
      for (var q = null, cl = null, C = s, w = s = 0, el = null, fl = h.next(); C !== null && !fl.done; w++, fl = h.next()) {
        C.index > w ? (el = C, C = null) : el = C.sibling;
        var Ta = y(r, C, fl.value, p);
        if (Ta === null) {
          C === null && (C = el);
          break;
        }
        l && C && Ta.alternate === null && t(r, C), s = n(Ta, s, w), cl === null ? q = Ta : cl.sibling = Ta, cl = Ta, C = el;
      }
      if (fl.done)
        return a(r, C), nl && Yt(r, w), q;
      if (C === null) {
        for (; !fl.done; w++, fl = h.next())
          fl = E(r, fl.value, p), fl !== null && (s = n(fl, s, w), cl === null ? q = fl : cl.sibling = fl, cl = fl);
        return nl && Yt(r, w), q;
      }
      for (C = e(C); !fl.done; w++, fl = h.next())
        fl = v(C, r, w, fl.value, p), fl !== null && (l && fl.alternate !== null && C.delete(fl.key === null ? w : fl.key), s = n(fl, s, w), cl === null ? q = fl : cl.sibling = fl, cl = fl);
      return l && C.forEach(function(lm) {
        return t(r, lm);
      }), nl && Yt(r, w), q;
    }
    function yl(r, s, h, p) {
      if (typeof h == "object" && h !== null && h.type === El && h.key === null && (h = h.props.children), typeof h == "object" && h !== null) {
        switch (h.$$typeof) {
          case bl:
            l: {
              for (var q = h.key; s !== null; ) {
                if (s.key === q) {
                  if (q = h.type, q === El) {
                    if (s.tag === 7) {
                      a(
                        r,
                        s.sibling
                      ), p = u(
                        s,
                        h.props.children
                      ), p.return = r, r = p;
                      break l;
                    }
                  } else if (s.elementType === q || typeof q == "object" && q !== null && q.$$typeof === Yl && qa(q) === s.type) {
                    a(
                      r,
                      s.sibling
                    ), p = u(s, h.props), Je(p, h), p.return = r, r = p;
                    break l;
                  }
                  a(r, s);
                  break;
                } else t(r, s);
                s = s.sibling;
              }
              h.type === El ? (p = Ua(
                h.props.children,
                r.mode,
                p,
                h.key
              ), p.return = r, r = p) : (p = Vu(
                h.type,
                h.key,
                h.props,
                null,
                r.mode,
                p
              ), Je(p, h), p.return = r, r = p);
            }
            return i(r);
          case ol:
            l: {
              for (q = h.key; s !== null; ) {
                if (s.key === q)
                  if (s.tag === 4 && s.stateNode.containerInfo === h.containerInfo && s.stateNode.implementation === h.implementation) {
                    a(
                      r,
                      s.sibling
                    ), p = u(s, h.children || []), p.return = r, r = p;
                    break l;
                  } else {
                    a(r, s);
                    break;
                  }
                else t(r, s);
                s = s.sibling;
              }
              p = _i(h, r.mode, p), p.return = r, r = p;
            }
            return i(r);
          case Yl:
            return h = qa(h), yl(
              r,
              s,
              h,
              p
            );
        }
        if (et(h))
          return N(
            r,
            s,
            h,
            p
          );
        if (Cl(h)) {
          if (q = Cl(h), typeof q != "function") throw Error(d(150));
          return h = q.call(h), j(
            r,
            s,
            h,
            p
          );
        }
        if (typeof h.then == "function")
          return yl(
            r,
            s,
            ku(h),
            p
          );
        if (h.$$typeof === X)
          return yl(
            r,
            s,
            Ju(r, h),
            p
          );
        Fu(r, h);
      }
      return typeof h == "string" && h !== "" || typeof h == "number" || typeof h == "bigint" ? (h = "" + h, s !== null && s.tag === 6 ? (a(r, s.sibling), p = u(s, h), p.return = r, r = p) : (a(r, s), p = Ai(h, r.mode, p), p.return = r, r = p), i(r)) : a(r, s);
    }
    return function(r, s, h, p) {
      try {
        Ke = 0;
        var q = yl(
          r,
          s,
          h,
          p
        );
        return se = null, q;
      } catch (C) {
        if (C === fe || C === Wu) throw C;
        var cl = ft(29, C, null, r.mode);
        return cl.lanes = p, cl.return = r, cl;
      } finally {
      }
    };
  }
  var Ba = Us(!0), Ns = Us(!1), na = !1;
  function Bi(l) {
    l.updateQueue = {
      baseState: l.memoizedState,
      firstBaseUpdate: null,
      lastBaseUpdate: null,
      shared: { pending: null, lanes: 0, hiddenCallbacks: null },
      callbacks: null
    };
  }
  function Yi(l, t) {
    l = l.updateQueue, t.updateQueue === l && (t.updateQueue = {
      baseState: l.baseState,
      firstBaseUpdate: l.firstBaseUpdate,
      lastBaseUpdate: l.lastBaseUpdate,
      shared: l.shared,
      callbacks: null
    });
  }
  function ia(l) {
    return { lane: l, tag: 0, payload: null, callback: null, next: null };
  }
  function ca(l, t, a) {
    var e = l.updateQueue;
    if (e === null) return null;
    if (e = e.shared, (sl & 2) !== 0) {
      var u = e.pending;
      return u === null ? t.next = t : (t.next = u.next, u.next = t), e.pending = t, t = Zu(l), ms(l, null, a), t;
    }
    return Qu(l, e, t, a), Zu(l);
  }
  function we(l, t, a) {
    if (t = t.updateQueue, t !== null && (t = t.shared, (a & 4194048) !== 0)) {
      var e = t.lanes;
      e &= l.pendingLanes, a |= e, t.lanes = a, Tf(l, a);
    }
  }
  function Gi(l, t) {
    var a = l.updateQueue, e = l.alternate;
    if (e !== null && (e = e.updateQueue, a === e)) {
      var u = null, n = null;
      if (a = a.firstBaseUpdate, a !== null) {
        do {
          var i = {
            lane: a.lane,
            tag: a.tag,
            payload: a.payload,
            callback: null,
            next: null
          };
          n === null ? u = n = i : n = n.next = i, a = a.next;
        } while (a !== null);
        n === null ? u = n = t : n = n.next = t;
      } else u = n = t;
      a = {
        baseState: e.baseState,
        firstBaseUpdate: u,
        lastBaseUpdate: n,
        shared: e.shared,
        callbacks: e.callbacks
      }, l.updateQueue = a;
      return;
    }
    l = a.lastBaseUpdate, l === null ? a.firstBaseUpdate = t : l.next = t, a.lastBaseUpdate = t;
  }
  var Xi = !1;
  function We() {
    if (Xi) {
      var l = ce;
      if (l !== null) throw l;
    }
  }
  function $e(l, t, a, e) {
    Xi = !1;
    var u = l.updateQueue;
    na = !1;
    var n = u.firstBaseUpdate, i = u.lastBaseUpdate, c = u.shared.pending;
    if (c !== null) {
      u.shared.pending = null;
      var f = c, m = f.next;
      f.next = null, i === null ? n = m : i.next = m, i = f;
      var g = l.alternate;
      g !== null && (g = g.updateQueue, c = g.lastBaseUpdate, c !== i && (c === null ? g.firstBaseUpdate = m : c.next = m, g.lastBaseUpdate = f));
    }
    if (n !== null) {
      var E = u.baseState;
      i = 0, g = m = f = null, c = n;
      do {
        var y = c.lane & -536870913, v = y !== c.lane;
        if (v ? (al & y) === y : (e & y) === y) {
          y !== 0 && y === ie && (Xi = !0), g !== null && (g = g.next = {
            lane: 0,
            tag: c.tag,
            payload: c.payload,
            callback: null,
            next: null
          });
          l: {
            var N = l, j = c;
            y = t;
            var yl = a;
            switch (j.tag) {
              case 1:
                if (N = j.payload, typeof N == "function") {
                  E = N.call(yl, E, y);
                  break l;
                }
                E = N;
                break l;
              case 3:
                N.flags = N.flags & -65537 | 128;
              case 0:
                if (N = j.payload, y = typeof N == "function" ? N.call(yl, E, y) : N, y == null) break l;
                E = R({}, E, y);
                break l;
              case 2:
                na = !0;
            }
          }
          y = c.callback, y !== null && (l.flags |= 64, v && (l.flags |= 8192), v = u.callbacks, v === null ? u.callbacks = [y] : v.push(y));
        } else
          v = {
            lane: y,
            tag: c.tag,
            payload: c.payload,
            callback: c.callback,
            next: null
          }, g === null ? (m = g = v, f = E) : g = g.next = v, i |= y;
        if (c = c.next, c === null) {
          if (c = u.shared.pending, c === null)
            break;
          v = c, c = v.next, v.next = null, u.lastBaseUpdate = v, u.shared.pending = null;
        }
      } while (!0);
      g === null && (f = E), u.baseState = f, u.firstBaseUpdate = m, u.lastBaseUpdate = g, n === null && (u.shared.lanes = 0), ra |= i, l.lanes = i, l.memoizedState = E;
    }
  }
  function Hs(l, t) {
    if (typeof l != "function")
      throw Error(d(191, l));
    l.call(t);
  }
  function Cs(l, t) {
    var a = l.callbacks;
    if (a !== null)
      for (l.callbacks = null, l = 0; l < a.length; l++)
        Hs(a[l], t);
  }
  var oe = o(null), Iu = o(0);
  function Rs(l, t) {
    l = $t, O(Iu, l), O(oe, t), $t = l | t.baseLanes;
  }
  function Qi() {
    O(Iu, $t), O(oe, oe.current);
  }
  function Zi() {
    $t = Iu.current, T(oe), T(Iu);
  }
  var st = o(null), zt = null;
  function fa(l) {
    var t = l.alternate;
    O(Ol, Ol.current & 1), O(st, l), zt === null && (t === null || oe.current !== null || t.memoizedState !== null) && (zt = l);
  }
  function Vi(l) {
    O(Ol, Ol.current), O(st, l), zt === null && (zt = l);
  }
  function qs(l) {
    l.tag === 22 ? (O(Ol, Ol.current), O(st, l), zt === null && (zt = l)) : sa();
  }
  function sa() {
    O(Ol, Ol.current), O(st, st.current);
  }
  function ot(l) {
    T(st), zt === l && (zt = null), T(Ol);
  }
  var Ol = o(0);
  function Pu(l) {
    for (var t = l; t !== null; ) {
      if (t.tag === 13) {
        var a = t.memoizedState;
        if (a !== null && (a = a.dehydrated, a === null || $c(a) || kc(a)))
          return t;
      } else if (t.tag === 19 && (t.memoizedProps.revealOrder === "forwards" || t.memoizedProps.revealOrder === "backwards" || t.memoizedProps.revealOrder === "unstable_legacy-backwards" || t.memoizedProps.revealOrder === "together")) {
        if ((t.flags & 128) !== 0) return t;
      } else if (t.child !== null) {
        t.child.return = t, t = t.child;
        continue;
      }
      if (t === l) break;
      for (; t.sibling === null; ) {
        if (t.return === null || t.return === l) return null;
        t = t.return;
      }
      t.sibling.return = t.return, t = t.sibling;
    }
    return null;
  }
  var Qt = 0, K = null, hl = null, Ul = null, ln = !1, de = !1, Ya = !1, tn = 0, ke = 0, re = null, L0 = 0;
  function _l() {
    throw Error(d(321));
  }
  function Li(l, t) {
    if (t === null) return !1;
    for (var a = 0; a < t.length && a < l.length; a++)
      if (!ct(l[a], t[a])) return !1;
    return !0;
  }
  function Ki(l, t, a, e, u, n) {
    return Qt = n, K = t, t.memoizedState = null, t.updateQueue = null, t.lanes = 0, S.H = l === null || l.memoizedState === null ? bo : ic, Ya = !1, n = a(e, u), Ya = !1, de && (n = Bs(
      t,
      a,
      e,
      u
    )), js(l), n;
  }
  function js(l) {
    S.H = Pe;
    var t = hl !== null && hl.next !== null;
    if (Qt = 0, Ul = hl = K = null, ln = !1, ke = 0, re = null, t) throw Error(d(300));
    l === null || Nl || (l = l.dependencies, l !== null && Ku(l) && (Nl = !0));
  }
  function Bs(l, t, a, e) {
    K = l;
    var u = 0;
    do {
      if (de && (re = null), ke = 0, de = !1, 25 <= u) throw Error(d(301));
      if (u += 1, Ul = hl = null, l.updateQueue != null) {
        var n = l.updateQueue;
        n.lastEffect = null, n.events = null, n.stores = null, n.memoCache != null && (n.memoCache.index = 0);
      }
      S.H = po, n = t(a, e);
    } while (de);
    return n;
  }
  function K0() {
    var l = S.H, t = l.useState()[0];
    return t = typeof t.then == "function" ? Fe(t) : t, l = l.useState()[0], (hl !== null ? hl.memoizedState : null) !== l && (K.flags |= 1024), t;
  }
  function Ji() {
    var l = tn !== 0;
    return tn = 0, l;
  }
  function wi(l, t, a) {
    t.updateQueue = l.updateQueue, t.flags &= -2053, l.lanes &= ~a;
  }
  function Wi(l) {
    if (ln) {
      for (l = l.memoizedState; l !== null; ) {
        var t = l.queue;
        t !== null && (t.pending = null), l = l.next;
      }
      ln = !1;
    }
    Qt = 0, Ul = hl = K = null, de = !1, ke = tn = 0, re = null;
  }
  function Wl() {
    var l = {
      memoizedState: null,
      baseState: null,
      baseQueue: null,
      queue: null,
      next: null
    };
    return Ul === null ? K.memoizedState = Ul = l : Ul = Ul.next = l, Ul;
  }
  function Ml() {
    if (hl === null) {
      var l = K.alternate;
      l = l !== null ? l.memoizedState : null;
    } else l = hl.next;
    var t = Ul === null ? K.memoizedState : Ul.next;
    if (t !== null)
      Ul = t, hl = l;
    else {
      if (l === null)
        throw K.alternate === null ? Error(d(467)) : Error(d(310));
      hl = l, l = {
        memoizedState: hl.memoizedState,
        baseState: hl.baseState,
        baseQueue: hl.baseQueue,
        queue: hl.queue,
        next: null
      }, Ul === null ? K.memoizedState = Ul = l : Ul = Ul.next = l;
    }
    return Ul;
  }
  function an() {
    return { lastEffect: null, events: null, stores: null, memoCache: null };
  }
  function Fe(l) {
    var t = ke;
    return ke += 1, re === null && (re = []), l = Os(re, l, t), t = K, (Ul === null ? t.memoizedState : Ul.next) === null && (t = t.alternate, S.H = t === null || t.memoizedState === null ? bo : ic), l;
  }
  function en(l) {
    if (l !== null && typeof l == "object") {
      if (typeof l.then == "function") return Fe(l);
      if (l.$$typeof === X) return Vl(l);
    }
    throw Error(d(438, String(l)));
  }
  function $i(l) {
    var t = null, a = K.updateQueue;
    if (a !== null && (t = a.memoCache), t == null) {
      var e = K.alternate;
      e !== null && (e = e.updateQueue, e !== null && (e = e.memoCache, e != null && (t = {
        data: e.data.map(function(u) {
          return u.slice();
        }),
        index: 0
      })));
    }
    if (t == null && (t = { data: [], index: 0 }), a === null && (a = an(), K.updateQueue = a), a.memoCache = t, a = t.data[t.index], a === void 0)
      for (a = t.data[t.index] = Array(l), e = 0; e < l; e++)
        a[e] = Ct;
    return t.index++, a;
  }
  function Zt(l, t) {
    return typeof t == "function" ? t(l) : t;
  }
  function un(l) {
    var t = Ml();
    return ki(t, hl, l);
  }
  function ki(l, t, a) {
    var e = l.queue;
    if (e === null) throw Error(d(311));
    e.lastRenderedReducer = a;
    var u = l.baseQueue, n = e.pending;
    if (n !== null) {
      if (u !== null) {
        var i = u.next;
        u.next = n.next, n.next = i;
      }
      t.baseQueue = u = n, e.pending = null;
    }
    if (n = l.baseState, u === null) l.memoizedState = n;
    else {
      t = u.next;
      var c = i = null, f = null, m = t, g = !1;
      do {
        var E = m.lane & -536870913;
        if (E !== m.lane ? (al & E) === E : (Qt & E) === E) {
          var y = m.revertLane;
          if (y === 0)
            f !== null && (f = f.next = {
              lane: 0,
              revertLane: 0,
              gesture: null,
              action: m.action,
              hasEagerState: m.hasEagerState,
              eagerState: m.eagerState,
              next: null
            }), E === ie && (g = !0);
          else if ((Qt & y) === y) {
            m = m.next, y === ie && (g = !0);
            continue;
          } else
            E = {
              lane: 0,
              revertLane: m.revertLane,
              gesture: null,
              action: m.action,
              hasEagerState: m.hasEagerState,
              eagerState: m.eagerState,
              next: null
            }, f === null ? (c = f = E, i = n) : f = f.next = E, K.lanes |= y, ra |= y;
          E = m.action, Ya && a(n, E), n = m.hasEagerState ? m.eagerState : a(n, E);
        } else
          y = {
            lane: E,
            revertLane: m.revertLane,
            gesture: m.gesture,
            action: m.action,
            hasEagerState: m.hasEagerState,
            eagerState: m.eagerState,
            next: null
          }, f === null ? (c = f = y, i = n) : f = f.next = y, K.lanes |= E, ra |= E;
        m = m.next;
      } while (m !== null && m !== t);
      if (f === null ? i = n : f.next = c, !ct(n, l.memoizedState) && (Nl = !0, g && (a = ce, a !== null)))
        throw a;
      l.memoizedState = n, l.baseState = i, l.baseQueue = f, e.lastRenderedState = n;
    }
    return u === null && (e.lanes = 0), [l.memoizedState, e.dispatch];
  }
  function Fi(l) {
    var t = Ml(), a = t.queue;
    if (a === null) throw Error(d(311));
    a.lastRenderedReducer = l;
    var e = a.dispatch, u = a.pending, n = t.memoizedState;
    if (u !== null) {
      a.pending = null;
      var i = u = u.next;
      do
        n = l(n, i.action), i = i.next;
      while (i !== u);
      ct(n, t.memoizedState) || (Nl = !0), t.memoizedState = n, t.baseQueue === null && (t.baseState = n), a.lastRenderedState = n;
    }
    return [n, e];
  }
  function Ys(l, t, a) {
    var e = K, u = Ml(), n = nl;
    if (n) {
      if (a === void 0) throw Error(d(407));
      a = a();
    } else a = t();
    var i = !ct(
      (hl || u).memoizedState,
      a
    );
    if (i && (u.memoizedState = a, Nl = !0), u = u.queue, lc(Qs.bind(null, e, u, l), [
      l
    ]), u.getSnapshot !== t || i || Ul !== null && Ul.memoizedState.tag & 1) {
      if (e.flags |= 2048, he(
        9,
        { destroy: void 0 },
        Xs.bind(
          null,
          e,
          u,
          a,
          t
        ),
        null
      ), vl === null) throw Error(d(349));
      n || (Qt & 127) !== 0 || Gs(e, t, a);
    }
    return a;
  }
  function Gs(l, t, a) {
    l.flags |= 16384, l = { getSnapshot: t, value: a }, t = K.updateQueue, t === null ? (t = an(), K.updateQueue = t, t.stores = [l]) : (a = t.stores, a === null ? t.stores = [l] : a.push(l));
  }
  function Xs(l, t, a, e) {
    t.value = a, t.getSnapshot = e, Zs(t) && Vs(l);
  }
  function Qs(l, t, a) {
    return a(function() {
      Zs(t) && Vs(l);
    });
  }
  function Zs(l) {
    var t = l.getSnapshot;
    l = l.value;
    try {
      var a = t();
      return !ct(l, a);
    } catch {
      return !0;
    }
  }
  function Vs(l) {
    var t = Da(l, 2);
    t !== null && tt(t, l, 2);
  }
  function Ii(l) {
    var t = Wl();
    if (typeof l == "function") {
      var a = l;
      if (l = a(), Ya) {
        It(!0);
        try {
          a();
        } finally {
          It(!1);
        }
      }
    }
    return t.memoizedState = t.baseState = l, t.queue = {
      pending: null,
      lanes: 0,
      dispatch: null,
      lastRenderedReducer: Zt,
      lastRenderedState: l
    }, t;
  }
  function Ls(l, t, a, e) {
    return l.baseState = a, ki(
      l,
      hl,
      typeof e == "function" ? e : Zt
    );
  }
  function J0(l, t, a, e, u) {
    if (fn(l)) throw Error(d(485));
    if (l = t.action, l !== null) {
      var n = {
        payload: u,
        action: l,
        next: null,
        isTransition: !0,
        status: "pending",
        value: null,
        reason: null,
        listeners: [],
        then: function(i) {
          n.listeners.push(i);
        }
      };
      S.T !== null ? a(!0) : n.isTransition = !1, e(n), a = t.pending, a === null ? (n.next = t.pending = n, Ks(t, n)) : (n.next = a.next, t.pending = a.next = n);
    }
  }
  function Ks(l, t) {
    var a = t.action, e = t.payload, u = l.state;
    if (t.isTransition) {
      var n = S.T, i = {};
      S.T = i;
      try {
        var c = a(u, e), f = S.S;
        f !== null && f(i, c), Js(l, t, c);
      } catch (m) {
        Pi(l, t, m);
      } finally {
        n !== null && i.types !== null && (n.types = i.types), S.T = n;
      }
    } else
      try {
        n = a(u, e), Js(l, t, n);
      } catch (m) {
        Pi(l, t, m);
      }
  }
  function Js(l, t, a) {
    a !== null && typeof a == "object" && typeof a.then == "function" ? a.then(
      function(e) {
        ws(l, t, e);
      },
      function(e) {
        return Pi(l, t, e);
      }
    ) : ws(l, t, a);
  }
  function ws(l, t, a) {
    t.status = "fulfilled", t.value = a, Ws(t), l.state = a, t = l.pending, t !== null && (a = t.next, a === t ? l.pending = null : (a = a.next, t.next = a, Ks(l, a)));
  }
  function Pi(l, t, a) {
    var e = l.pending;
    if (l.pending = null, e !== null) {
      e = e.next;
      do
        t.status = "rejected", t.reason = a, Ws(t), t = t.next;
      while (t !== e);
    }
    l.action = null;
  }
  function Ws(l) {
    l = l.listeners;
    for (var t = 0; t < l.length; t++) (0, l[t])();
  }
  function $s(l, t) {
    return t;
  }
  function ks(l, t) {
    if (nl) {
      var a = vl.formState;
      if (a !== null) {
        l: {
          var e = K;
          if (nl) {
            if (gl) {
              t: {
                for (var u = gl, n = pt; u.nodeType !== 8; ) {
                  if (!n) {
                    u = null;
                    break t;
                  }
                  if (u = Tt(
                    u.nextSibling
                  ), u === null) {
                    u = null;
                    break t;
                  }
                }
                n = u.data, u = n === "F!" || n === "F" ? u : null;
              }
              if (u) {
                gl = Tt(
                  u.nextSibling
                ), e = u.data === "F!";
                break l;
              }
            }
            ea(e);
          }
          e = !1;
        }
        e && (t = a[0]);
      }
    }
    return a = Wl(), a.memoizedState = a.baseState = t, e = {
      pending: null,
      lanes: 0,
      dispatch: null,
      lastRenderedReducer: $s,
      lastRenderedState: t
    }, a.queue = e, a = vo.bind(
      null,
      K,
      e
    ), e.dispatch = a, e = Ii(!1), n = nc.bind(
      null,
      K,
      !1,
      e.queue
    ), e = Wl(), u = {
      state: t,
      dispatch: null,
      action: l,
      pending: null
    }, e.queue = u, a = J0.bind(
      null,
      K,
      u,
      n,
      a
    ), u.dispatch = a, e.memoizedState = l, [t, a, !1];
  }
  function Fs(l) {
    var t = Ml();
    return Is(t, hl, l);
  }
  function Is(l, t, a) {
    if (t = ki(
      l,
      t,
      $s
    )[0], l = un(Zt)[0], typeof t == "object" && t !== null && typeof t.then == "function")
      try {
        var e = Fe(t);
      } catch (i) {
        throw i === fe ? Wu : i;
      }
    else e = t;
    t = Ml();
    var u = t.queue, n = u.dispatch;
    return a !== t.memoizedState && (K.flags |= 2048, he(
      9,
      { destroy: void 0 },
      w0.bind(null, u, a),
      null
    )), [e, n, l];
  }
  function w0(l, t) {
    l.action = t;
  }
  function Ps(l) {
    var t = Ml(), a = hl;
    if (a !== null)
      return Is(t, a, l);
    Ml(), t = t.memoizedState, a = Ml();
    var e = a.queue.dispatch;
    return a.memoizedState = l, [t, e, !1];
  }
  function he(l, t, a, e) {
    return l = { tag: l, create: a, deps: e, inst: t, next: null }, t = K.updateQueue, t === null && (t = an(), K.updateQueue = t), a = t.lastEffect, a === null ? t.lastEffect = l.next = l : (e = a.next, a.next = l, l.next = e, t.lastEffect = l), l;
  }
  function lo() {
    return Ml().memoizedState;
  }
  function nn(l, t, a, e) {
    var u = Wl();
    K.flags |= l, u.memoizedState = he(
      1 | t,
      { destroy: void 0 },
      a,
      e === void 0 ? null : e
    );
  }
  function cn(l, t, a, e) {
    var u = Ml();
    e = e === void 0 ? null : e;
    var n = u.memoizedState.inst;
    hl !== null && e !== null && Li(e, hl.memoizedState.deps) ? u.memoizedState = he(t, n, a, e) : (K.flags |= l, u.memoizedState = he(
      1 | t,
      n,
      a,
      e
    ));
  }
  function to(l, t) {
    nn(8390656, 8, l, t);
  }
  function lc(l, t) {
    cn(2048, 8, l, t);
  }
  function W0(l) {
    K.flags |= 4;
    var t = K.updateQueue;
    if (t === null)
      t = an(), K.updateQueue = t, t.events = [l];
    else {
      var a = t.events;
      a === null ? t.events = [l] : a.push(l);
    }
  }
  function ao(l) {
    var t = Ml().memoizedState;
    return W0({ ref: t, nextImpl: l }), function() {
      if ((sl & 2) !== 0) throw Error(d(440));
      return t.impl.apply(void 0, arguments);
    };
  }
  function eo(l, t) {
    return cn(4, 2, l, t);
  }
  function uo(l, t) {
    return cn(4, 4, l, t);
  }
  function no(l, t) {
    if (typeof t == "function") {
      l = l();
      var a = t(l);
      return function() {
        typeof a == "function" ? a() : t(null);
      };
    }
    if (t != null)
      return l = l(), t.current = l, function() {
        t.current = null;
      };
  }
  function io(l, t, a) {
    a = a != null ? a.concat([l]) : null, cn(4, 4, no.bind(null, t, l), a);
  }
  function tc() {
  }
  function co(l, t) {
    var a = Ml();
    t = t === void 0 ? null : t;
    var e = a.memoizedState;
    return t !== null && Li(t, e[1]) ? e[0] : (a.memoizedState = [l, t], l);
  }
  function fo(l, t) {
    var a = Ml();
    t = t === void 0 ? null : t;
    var e = a.memoizedState;
    if (t !== null && Li(t, e[1]))
      return e[0];
    if (e = l(), Ya) {
      It(!0);
      try {
        l();
      } finally {
        It(!1);
      }
    }
    return a.memoizedState = [e, t], e;
  }
  function ac(l, t, a) {
    return a === void 0 || (Qt & 1073741824) !== 0 && (al & 261930) === 0 ? l.memoizedState = t : (l.memoizedState = a, l = od(), K.lanes |= l, ra |= l, a);
  }
  function so(l, t, a, e) {
    return ct(a, t) ? a : oe.current !== null ? (l = ac(l, a, e), ct(l, t) || (Nl = !0), l) : (Qt & 42) === 0 || (Qt & 1073741824) !== 0 && (al & 261930) === 0 ? (Nl = !0, l.memoizedState = a) : (l = od(), K.lanes |= l, ra |= l, t);
  }
  function oo(l, t, a, e, u) {
    var n = b.p;
    b.p = n !== 0 && 8 > n ? n : 8;
    var i = S.T, c = {};
    S.T = c, nc(l, !1, t, a);
    try {
      var f = u(), m = S.S;
      if (m !== null && m(c, f), f !== null && typeof f == "object" && typeof f.then == "function") {
        var g = V0(
          f,
          e
        );
        Ie(
          l,
          t,
          g,
          ht(l)
        );
      } else
        Ie(
          l,
          t,
          e,
          ht(l)
        );
    } catch (E) {
      Ie(
        l,
        t,
        { then: function() {
        }, status: "rejected", reason: E },
        ht()
      );
    } finally {
      b.p = n, i !== null && c.types !== null && (i.types = c.types), S.T = i;
    }
  }
  function $0() {
  }
  function ec(l, t, a, e) {
    if (l.tag !== 5) throw Error(d(476));
    var u = ro(l).queue;
    oo(
      l,
      u,
      t,
      M,
      a === null ? $0 : function() {
        return ho(l), a(e);
      }
    );
  }
  function ro(l) {
    var t = l.memoizedState;
    if (t !== null) return t;
    t = {
      memoizedState: M,
      baseState: M,
      baseQueue: null,
      queue: {
        pending: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: Zt,
        lastRenderedState: M
      },
      next: null
    };
    var a = {};
    return t.next = {
      memoizedState: a,
      baseState: a,
      baseQueue: null,
      queue: {
        pending: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: Zt,
        lastRenderedState: a
      },
      next: null
    }, l.memoizedState = t, l = l.alternate, l !== null && (l.memoizedState = t), t;
  }
  function ho(l) {
    var t = ro(l);
    t.next === null && (t = l.alternate.memoizedState), Ie(
      l,
      t.next.queue,
      {},
      ht()
    );
  }
  function uc() {
    return Vl(yu);
  }
  function mo() {
    return Ml().memoizedState;
  }
  function yo() {
    return Ml().memoizedState;
  }
  function k0(l) {
    for (var t = l.return; t !== null; ) {
      switch (t.tag) {
        case 24:
        case 3:
          var a = ht();
          l = ia(a);
          var e = ca(t, l, a);
          e !== null && (tt(e, t, a), we(e, t, a)), t = { cache: Ci() }, l.payload = t;
          return;
      }
      t = t.return;
    }
  }
  function F0(l, t, a) {
    var e = ht();
    a = {
      lane: e,
      revertLane: 0,
      gesture: null,
      action: a,
      hasEagerState: !1,
      eagerState: null,
      next: null
    }, fn(l) ? go(t, a) : (a = Ti(l, t, a, e), a !== null && (tt(a, l, e), So(a, t, e)));
  }
  function vo(l, t, a) {
    var e = ht();
    Ie(l, t, a, e);
  }
  function Ie(l, t, a, e) {
    var u = {
      lane: e,
      revertLane: 0,
      gesture: null,
      action: a,
      hasEagerState: !1,
      eagerState: null,
      next: null
    };
    if (fn(l)) go(t, u);
    else {
      var n = l.alternate;
      if (l.lanes === 0 && (n === null || n.lanes === 0) && (n = t.lastRenderedReducer, n !== null))
        try {
          var i = t.lastRenderedState, c = n(i, a);
          if (u.hasEagerState = !0, u.eagerState = c, ct(c, i))
            return Qu(l, t, u, 0), vl === null && Xu(), !1;
        } catch {
        } finally {
        }
      if (a = Ti(l, t, u, e), a !== null)
        return tt(a, l, e), So(a, t, e), !0;
    }
    return !1;
  }
  function nc(l, t, a, e) {
    if (e = {
      lane: 2,
      revertLane: Bc(),
      gesture: null,
      action: e,
      hasEagerState: !1,
      eagerState: null,
      next: null
    }, fn(l)) {
      if (t) throw Error(d(479));
    } else
      t = Ti(
        l,
        a,
        e,
        2
      ), t !== null && tt(t, l, 2);
  }
  function fn(l) {
    var t = l.alternate;
    return l === K || t !== null && t === K;
  }
  function go(l, t) {
    de = ln = !0;
    var a = l.pending;
    a === null ? t.next = t : (t.next = a.next, a.next = t), l.pending = t;
  }
  function So(l, t, a) {
    if ((a & 4194048) !== 0) {
      var e = t.lanes;
      e &= l.pendingLanes, a |= e, t.lanes = a, Tf(l, a);
    }
  }
  var Pe = {
    readContext: Vl,
    use: en,
    useCallback: _l,
    useContext: _l,
    useEffect: _l,
    useImperativeHandle: _l,
    useLayoutEffect: _l,
    useInsertionEffect: _l,
    useMemo: _l,
    useReducer: _l,
    useRef: _l,
    useState: _l,
    useDebugValue: _l,
    useDeferredValue: _l,
    useTransition: _l,
    useSyncExternalStore: _l,
    useId: _l,
    useHostTransitionStatus: _l,
    useFormState: _l,
    useActionState: _l,
    useOptimistic: _l,
    useMemoCache: _l,
    useCacheRefresh: _l
  };
  Pe.useEffectEvent = _l;
  var bo = {
    readContext: Vl,
    use: en,
    useCallback: function(l, t) {
      return Wl().memoizedState = [
        l,
        t === void 0 ? null : t
      ], l;
    },
    useContext: Vl,
    useEffect: to,
    useImperativeHandle: function(l, t, a) {
      a = a != null ? a.concat([l]) : null, nn(
        4194308,
        4,
        no.bind(null, t, l),
        a
      );
    },
    useLayoutEffect: function(l, t) {
      return nn(4194308, 4, l, t);
    },
    useInsertionEffect: function(l, t) {
      nn(4, 2, l, t);
    },
    useMemo: function(l, t) {
      var a = Wl();
      t = t === void 0 ? null : t;
      var e = l();
      if (Ya) {
        It(!0);
        try {
          l();
        } finally {
          It(!1);
        }
      }
      return a.memoizedState = [e, t], e;
    },
    useReducer: function(l, t, a) {
      var e = Wl();
      if (a !== void 0) {
        var u = a(t);
        if (Ya) {
          It(!0);
          try {
            a(t);
          } finally {
            It(!1);
          }
        }
      } else u = t;
      return e.memoizedState = e.baseState = u, l = {
        pending: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: l,
        lastRenderedState: u
      }, e.queue = l, l = l.dispatch = F0.bind(
        null,
        K,
        l
      ), [e.memoizedState, l];
    },
    useRef: function(l) {
      var t = Wl();
      return l = { current: l }, t.memoizedState = l;
    },
    useState: function(l) {
      l = Ii(l);
      var t = l.queue, a = vo.bind(null, K, t);
      return t.dispatch = a, [l.memoizedState, a];
    },
    useDebugValue: tc,
    useDeferredValue: function(l, t) {
      var a = Wl();
      return ac(a, l, t);
    },
    useTransition: function() {
      var l = Ii(!1);
      return l = oo.bind(
        null,
        K,
        l.queue,
        !0,
        !1
      ), Wl().memoizedState = l, [!1, l];
    },
    useSyncExternalStore: function(l, t, a) {
      var e = K, u = Wl();
      if (nl) {
        if (a === void 0)
          throw Error(d(407));
        a = a();
      } else {
        if (a = t(), vl === null)
          throw Error(d(349));
        (al & 127) !== 0 || Gs(e, t, a);
      }
      u.memoizedState = a;
      var n = { value: a, getSnapshot: t };
      return u.queue = n, to(Qs.bind(null, e, n, l), [
        l
      ]), e.flags |= 2048, he(
        9,
        { destroy: void 0 },
        Xs.bind(
          null,
          e,
          n,
          a,
          t
        ),
        null
      ), a;
    },
    useId: function() {
      var l = Wl(), t = vl.identifierPrefix;
      if (nl) {
        var a = Ut, e = Dt;
        a = (e & ~(1 << 32 - it(e) - 1)).toString(32) + a, t = "_" + t + "R_" + a, a = tn++, 0 < a && (t += "H" + a.toString(32)), t += "_";
      } else
        a = L0++, t = "_" + t + "r_" + a.toString(32) + "_";
      return l.memoizedState = t;
    },
    useHostTransitionStatus: uc,
    useFormState: ks,
    useActionState: ks,
    useOptimistic: function(l) {
      var t = Wl();
      t.memoizedState = t.baseState = l;
      var a = {
        pending: null,
        lanes: 0,
        dispatch: null,
        lastRenderedReducer: null,
        lastRenderedState: null
      };
      return t.queue = a, t = nc.bind(
        null,
        K,
        !0,
        a
      ), a.dispatch = t, [l, t];
    },
    useMemoCache: $i,
    useCacheRefresh: function() {
      return Wl().memoizedState = k0.bind(
        null,
        K
      );
    },
    useEffectEvent: function(l) {
      var t = Wl(), a = { impl: l };
      return t.memoizedState = a, function() {
        if ((sl & 2) !== 0)
          throw Error(d(440));
        return a.impl.apply(void 0, arguments);
      };
    }
  }, ic = {
    readContext: Vl,
    use: en,
    useCallback: co,
    useContext: Vl,
    useEffect: lc,
    useImperativeHandle: io,
    useInsertionEffect: eo,
    useLayoutEffect: uo,
    useMemo: fo,
    useReducer: un,
    useRef: lo,
    useState: function() {
      return un(Zt);
    },
    useDebugValue: tc,
    useDeferredValue: function(l, t) {
      var a = Ml();
      return so(
        a,
        hl.memoizedState,
        l,
        t
      );
    },
    useTransition: function() {
      var l = un(Zt)[0], t = Ml().memoizedState;
      return [
        typeof l == "boolean" ? l : Fe(l),
        t
      ];
    },
    useSyncExternalStore: Ys,
    useId: mo,
    useHostTransitionStatus: uc,
    useFormState: Fs,
    useActionState: Fs,
    useOptimistic: function(l, t) {
      var a = Ml();
      return Ls(a, hl, l, t);
    },
    useMemoCache: $i,
    useCacheRefresh: yo
  };
  ic.useEffectEvent = ao;
  var po = {
    readContext: Vl,
    use: en,
    useCallback: co,
    useContext: Vl,
    useEffect: lc,
    useImperativeHandle: io,
    useInsertionEffect: eo,
    useLayoutEffect: uo,
    useMemo: fo,
    useReducer: Fi,
    useRef: lo,
    useState: function() {
      return Fi(Zt);
    },
    useDebugValue: tc,
    useDeferredValue: function(l, t) {
      var a = Ml();
      return hl === null ? ac(a, l, t) : so(
        a,
        hl.memoizedState,
        l,
        t
      );
    },
    useTransition: function() {
      var l = Fi(Zt)[0], t = Ml().memoizedState;
      return [
        typeof l == "boolean" ? l : Fe(l),
        t
      ];
    },
    useSyncExternalStore: Ys,
    useId: mo,
    useHostTransitionStatus: uc,
    useFormState: Ps,
    useActionState: Ps,
    useOptimistic: function(l, t) {
      var a = Ml();
      return hl !== null ? Ls(a, hl, l, t) : (a.baseState = l, [l, a.queue.dispatch]);
    },
    useMemoCache: $i,
    useCacheRefresh: yo
  };
  po.useEffectEvent = ao;
  function cc(l, t, a, e) {
    t = l.memoizedState, a = a(e, t), a = a == null ? t : R({}, t, a), l.memoizedState = a, l.lanes === 0 && (l.updateQueue.baseState = a);
  }
  var fc = {
    enqueueSetState: function(l, t, a) {
      l = l._reactInternals;
      var e = ht(), u = ia(e);
      u.payload = t, a != null && (u.callback = a), t = ca(l, u, e), t !== null && (tt(t, l, e), we(t, l, e));
    },
    enqueueReplaceState: function(l, t, a) {
      l = l._reactInternals;
      var e = ht(), u = ia(e);
      u.tag = 1, u.payload = t, a != null && (u.callback = a), t = ca(l, u, e), t !== null && (tt(t, l, e), we(t, l, e));
    },
    enqueueForceUpdate: function(l, t) {
      l = l._reactInternals;
      var a = ht(), e = ia(a);
      e.tag = 2, t != null && (e.callback = t), t = ca(l, e, a), t !== null && (tt(t, l, a), we(t, l, a));
    }
  };
  function zo(l, t, a, e, u, n, i) {
    return l = l.stateNode, typeof l.shouldComponentUpdate == "function" ? l.shouldComponentUpdate(e, n, i) : t.prototype && t.prototype.isPureReactComponent ? !Ge(a, e) || !Ge(u, n) : !0;
  }
  function To(l, t, a, e) {
    l = t.state, typeof t.componentWillReceiveProps == "function" && t.componentWillReceiveProps(a, e), typeof t.UNSAFE_componentWillReceiveProps == "function" && t.UNSAFE_componentWillReceiveProps(a, e), t.state !== l && fc.enqueueReplaceState(t, t.state, null);
  }
  function Ga(l, t) {
    var a = t;
    if ("ref" in t) {
      a = {};
      for (var e in t)
        e !== "ref" && (a[e] = t[e]);
    }
    if (l = l.defaultProps) {
      a === t && (a = R({}, a));
      for (var u in l)
        a[u] === void 0 && (a[u] = l[u]);
    }
    return a;
  }
  function Eo(l) {
    Gu(l);
  }
  function Ao(l) {
    console.error(l);
  }
  function _o(l) {
    Gu(l);
  }
  function sn(l, t) {
    try {
      var a = l.onUncaughtError;
      a(t.value, { componentStack: t.stack });
    } catch (e) {
      setTimeout(function() {
        throw e;
      });
    }
  }
  function xo(l, t, a) {
    try {
      var e = l.onCaughtError;
      e(a.value, {
        componentStack: a.stack,
        errorBoundary: t.tag === 1 ? t.stateNode : null
      });
    } catch (u) {
      setTimeout(function() {
        throw u;
      });
    }
  }
  function sc(l, t, a) {
    return a = ia(a), a.tag = 3, a.payload = { element: null }, a.callback = function() {
      sn(l, t);
    }, a;
  }
  function Oo(l) {
    return l = ia(l), l.tag = 3, l;
  }
  function Mo(l, t, a, e) {
    var u = a.type.getDerivedStateFromError;
    if (typeof u == "function") {
      var n = e.value;
      l.payload = function() {
        return u(n);
      }, l.callback = function() {
        xo(t, a, e);
      };
    }
    var i = a.stateNode;
    i !== null && typeof i.componentDidCatch == "function" && (l.callback = function() {
      xo(t, a, e), typeof u != "function" && (ha === null ? ha = /* @__PURE__ */ new Set([this]) : ha.add(this));
      var c = e.stack;
      this.componentDidCatch(e.value, {
        componentStack: c !== null ? c : ""
      });
    });
  }
  function I0(l, t, a, e, u) {
    if (a.flags |= 32768, e !== null && typeof e == "object" && typeof e.then == "function") {
      if (t = a.alternate, t !== null && ne(
        t,
        a,
        u,
        !0
      ), a = st.current, a !== null) {
        switch (a.tag) {
          case 31:
          case 13:
            return zt === null ? zn() : a.alternate === null && xl === 0 && (xl = 3), a.flags &= -257, a.flags |= 65536, a.lanes = u, e === $u ? a.flags |= 16384 : (t = a.updateQueue, t === null ? a.updateQueue = /* @__PURE__ */ new Set([e]) : t.add(e), Rc(l, e, u)), !1;
          case 22:
            return a.flags |= 65536, e === $u ? a.flags |= 16384 : (t = a.updateQueue, t === null ? (t = {
              transitions: null,
              markerInstances: null,
              retryQueue: /* @__PURE__ */ new Set([e])
            }, a.updateQueue = t) : (a = t.retryQueue, a === null ? t.retryQueue = /* @__PURE__ */ new Set([e]) : a.add(e)), Rc(l, e, u)), !1;
        }
        throw Error(d(435, a.tag));
      }
      return Rc(l, e, u), zn(), !1;
    }
    if (nl)
      return t = st.current, t !== null ? ((t.flags & 65536) === 0 && (t.flags |= 256), t.flags |= 65536, t.lanes = u, e !== Mi && (l = Error(d(422), { cause: e }), Ze(gt(l, a)))) : (e !== Mi && (t = Error(d(423), {
        cause: e
      }), Ze(
        gt(t, a)
      )), l = l.current.alternate, l.flags |= 65536, u &= -u, l.lanes |= u, e = gt(e, a), u = sc(
        l.stateNode,
        e,
        u
      ), Gi(l, u), xl !== 4 && (xl = 2)), !1;
    var n = Error(d(520), { cause: e });
    if (n = gt(n, a), cu === null ? cu = [n] : cu.push(n), xl !== 4 && (xl = 2), t === null) return !0;
    e = gt(e, a), a = t;
    do {
      switch (a.tag) {
        case 3:
          return a.flags |= 65536, l = u & -u, a.lanes |= l, l = sc(a.stateNode, e, l), Gi(a, l), !1;
        case 1:
          if (t = a.type, n = a.stateNode, (a.flags & 128) === 0 && (typeof t.getDerivedStateFromError == "function" || n !== null && typeof n.componentDidCatch == "function" && (ha === null || !ha.has(n))))
            return a.flags |= 65536, u &= -u, a.lanes |= u, u = Oo(u), Mo(
              u,
              l,
              a,
              e
            ), Gi(a, u), !1;
      }
      a = a.return;
    } while (a !== null);
    return !1;
  }
  var oc = Error(d(461)), Nl = !1;
  function Ll(l, t, a, e) {
    t.child = l === null ? Ns(t, null, a, e) : Ba(
      t,
      l.child,
      a,
      e
    );
  }
  function Do(l, t, a, e, u) {
    a = a.render;
    var n = t.ref;
    if ("ref" in e) {
      var i = {};
      for (var c in e)
        c !== "ref" && (i[c] = e[c]);
    } else i = e;
    return Ca(t), e = Ki(
      l,
      t,
      a,
      i,
      n,
      u
    ), c = Ji(), l !== null && !Nl ? (wi(l, t, u), Vt(l, t, u)) : (nl && c && xi(t), t.flags |= 1, Ll(l, t, e, u), t.child);
  }
  function Uo(l, t, a, e, u) {
    if (l === null) {
      var n = a.type;
      return typeof n == "function" && !Ei(n) && n.defaultProps === void 0 && a.compare === null ? (t.tag = 15, t.type = n, No(
        l,
        t,
        n,
        e,
        u
      )) : (l = Vu(
        a.type,
        null,
        e,
        t,
        t.mode,
        u
      ), l.ref = t.ref, l.return = t, t.child = l);
    }
    if (n = l.child, !Sc(l, u)) {
      var i = n.memoizedProps;
      if (a = a.compare, a = a !== null ? a : Ge, a(i, e) && l.ref === t.ref)
        return Vt(l, t, u);
    }
    return t.flags |= 1, l = Bt(n, e), l.ref = t.ref, l.return = t, t.child = l;
  }
  function No(l, t, a, e, u) {
    if (l !== null) {
      var n = l.memoizedProps;
      if (Ge(n, e) && l.ref === t.ref)
        if (Nl = !1, t.pendingProps = e = n, Sc(l, u))
          (l.flags & 131072) !== 0 && (Nl = !0);
        else
          return t.lanes = l.lanes, Vt(l, t, u);
    }
    return dc(
      l,
      t,
      a,
      e,
      u
    );
  }
  function Ho(l, t, a, e) {
    var u = e.children, n = l !== null ? l.memoizedState : null;
    if (l === null && t.stateNode === null && (t.stateNode = {
      _visibility: 1,
      _pendingMarkers: null,
      _retryCache: null,
      _transitions: null
    }), e.mode === "hidden") {
      if ((t.flags & 128) !== 0) {
        if (n = n !== null ? n.baseLanes | a : a, l !== null) {
          for (e = t.child = l.child, u = 0; e !== null; )
            u = u | e.lanes | e.childLanes, e = e.sibling;
          e = u & ~n;
        } else e = 0, t.child = null;
        return Co(
          l,
          t,
          n,
          a,
          e
        );
      }
      if ((a & 536870912) !== 0)
        t.memoizedState = { baseLanes: 0, cachePool: null }, l !== null && wu(
          t,
          n !== null ? n.cachePool : null
        ), n !== null ? Rs(t, n) : Qi(), qs(t);
      else
        return e = t.lanes = 536870912, Co(
          l,
          t,
          n !== null ? n.baseLanes | a : a,
          a,
          e
        );
    } else
      n !== null ? (wu(t, n.cachePool), Rs(t, n), sa(), t.memoizedState = null) : (l !== null && wu(t, null), Qi(), sa());
    return Ll(l, t, u, a), t.child;
  }
  function lu(l, t) {
    return l !== null && l.tag === 22 || t.stateNode !== null || (t.stateNode = {
      _visibility: 1,
      _pendingMarkers: null,
      _retryCache: null,
      _transitions: null
    }), t.sibling;
  }
  function Co(l, t, a, e, u) {
    var n = qi();
    return n = n === null ? null : { parent: Dl._currentValue, pool: n }, t.memoizedState = {
      baseLanes: a,
      cachePool: n
    }, l !== null && wu(t, null), Qi(), qs(t), l !== null && ne(l, t, e, !0), t.childLanes = u, null;
  }
  function on(l, t) {
    return t = rn(
      { mode: t.mode, children: t.children },
      l.mode
    ), t.ref = l.ref, l.child = t, t.return = l, t;
  }
  function Ro(l, t, a) {
    return Ba(t, l.child, null, a), l = on(t, t.pendingProps), l.flags |= 2, ot(t), t.memoizedState = null, l;
  }
  function P0(l, t, a) {
    var e = t.pendingProps, u = (t.flags & 128) !== 0;
    if (t.flags &= -129, l === null) {
      if (nl) {
        if (e.mode === "hidden")
          return l = on(t, e), t.lanes = 536870912, lu(null, l);
        if (Vi(t), (l = gl) ? (l = Jd(
          l,
          pt
        ), l = l !== null && l.data === "&" ? l : null, l !== null && (t.memoizedState = {
          dehydrated: l,
          treeContext: ta !== null ? { id: Dt, overflow: Ut } : null,
          retryLane: 536870912,
          hydrationErrors: null
        }, a = vs(l), a.return = t, t.child = a, Zl = t, gl = null)) : l = null, l === null) throw ea(t);
        return t.lanes = 536870912, null;
      }
      return on(t, e);
    }
    var n = l.memoizedState;
    if (n !== null) {
      var i = n.dehydrated;
      if (Vi(t), u)
        if (t.flags & 256)
          t.flags &= -257, t = Ro(
            l,
            t,
            a
          );
        else if (t.memoizedState !== null)
          t.child = l.child, t.flags |= 128, t = null;
        else throw Error(d(558));
      else if (Nl || ne(l, t, a, !1), u = (a & l.childLanes) !== 0, Nl || u) {
        if (e = vl, e !== null && (i = Ef(e, a), i !== 0 && i !== n.retryLane))
          throw n.retryLane = i, Da(l, i), tt(e, l, i), oc;
        zn(), t = Ro(
          l,
          t,
          a
        );
      } else
        l = n.treeContext, gl = Tt(i.nextSibling), Zl = t, nl = !0, aa = null, pt = !1, l !== null && bs(t, l), t = on(t, e), t.flags |= 4096;
      return t;
    }
    return l = Bt(l.child, {
      mode: e.mode,
      children: e.children
    }), l.ref = t.ref, t.child = l, l.return = t, l;
  }
  function dn(l, t) {
    var a = t.ref;
    if (a === null)
      l !== null && l.ref !== null && (t.flags |= 4194816);
    else {
      if (typeof a != "function" && typeof a != "object")
        throw Error(d(284));
      (l === null || l.ref !== a) && (t.flags |= 4194816);
    }
  }
  function dc(l, t, a, e, u) {
    return Ca(t), a = Ki(
      l,
      t,
      a,
      e,
      void 0,
      u
    ), e = Ji(), l !== null && !Nl ? (wi(l, t, u), Vt(l, t, u)) : (nl && e && xi(t), t.flags |= 1, Ll(l, t, a, u), t.child);
  }
  function qo(l, t, a, e, u, n) {
    return Ca(t), t.updateQueue = null, a = Bs(
      t,
      e,
      a,
      u
    ), js(l), e = Ji(), l !== null && !Nl ? (wi(l, t, n), Vt(l, t, n)) : (nl && e && xi(t), t.flags |= 1, Ll(l, t, a, n), t.child);
  }
  function jo(l, t, a, e, u) {
    if (Ca(t), t.stateNode === null) {
      var n = te, i = a.contextType;
      typeof i == "object" && i !== null && (n = Vl(i)), n = new a(e, n), t.memoizedState = n.state !== null && n.state !== void 0 ? n.state : null, n.updater = fc, t.stateNode = n, n._reactInternals = t, n = t.stateNode, n.props = e, n.state = t.memoizedState, n.refs = {}, Bi(t), i = a.contextType, n.context = typeof i == "object" && i !== null ? Vl(i) : te, n.state = t.memoizedState, i = a.getDerivedStateFromProps, typeof i == "function" && (cc(
        t,
        a,
        i,
        e
      ), n.state = t.memoizedState), typeof a.getDerivedStateFromProps == "function" || typeof n.getSnapshotBeforeUpdate == "function" || typeof n.UNSAFE_componentWillMount != "function" && typeof n.componentWillMount != "function" || (i = n.state, typeof n.componentWillMount == "function" && n.componentWillMount(), typeof n.UNSAFE_componentWillMount == "function" && n.UNSAFE_componentWillMount(), i !== n.state && fc.enqueueReplaceState(n, n.state, null), $e(t, e, n, u), We(), n.state = t.memoizedState), typeof n.componentDidMount == "function" && (t.flags |= 4194308), e = !0;
    } else if (l === null) {
      n = t.stateNode;
      var c = t.memoizedProps, f = Ga(a, c);
      n.props = f;
      var m = n.context, g = a.contextType;
      i = te, typeof g == "object" && g !== null && (i = Vl(g));
      var E = a.getDerivedStateFromProps;
      g = typeof E == "function" || typeof n.getSnapshotBeforeUpdate == "function", c = t.pendingProps !== c, g || typeof n.UNSAFE_componentWillReceiveProps != "function" && typeof n.componentWillReceiveProps != "function" || (c || m !== i) && To(
        t,
        n,
        e,
        i
      ), na = !1;
      var y = t.memoizedState;
      n.state = y, $e(t, e, n, u), We(), m = t.memoizedState, c || y !== m || na ? (typeof E == "function" && (cc(
        t,
        a,
        E,
        e
      ), m = t.memoizedState), (f = na || zo(
        t,
        a,
        f,
        e,
        y,
        m,
        i
      )) ? (g || typeof n.UNSAFE_componentWillMount != "function" && typeof n.componentWillMount != "function" || (typeof n.componentWillMount == "function" && n.componentWillMount(), typeof n.UNSAFE_componentWillMount == "function" && n.UNSAFE_componentWillMount()), typeof n.componentDidMount == "function" && (t.flags |= 4194308)) : (typeof n.componentDidMount == "function" && (t.flags |= 4194308), t.memoizedProps = e, t.memoizedState = m), n.props = e, n.state = m, n.context = i, e = f) : (typeof n.componentDidMount == "function" && (t.flags |= 4194308), e = !1);
    } else {
      n = t.stateNode, Yi(l, t), i = t.memoizedProps, g = Ga(a, i), n.props = g, E = t.pendingProps, y = n.context, m = a.contextType, f = te, typeof m == "object" && m !== null && (f = Vl(m)), c = a.getDerivedStateFromProps, (m = typeof c == "function" || typeof n.getSnapshotBeforeUpdate == "function") || typeof n.UNSAFE_componentWillReceiveProps != "function" && typeof n.componentWillReceiveProps != "function" || (i !== E || y !== f) && To(
        t,
        n,
        e,
        f
      ), na = !1, y = t.memoizedState, n.state = y, $e(t, e, n, u), We();
      var v = t.memoizedState;
      i !== E || y !== v || na || l !== null && l.dependencies !== null && Ku(l.dependencies) ? (typeof c == "function" && (cc(
        t,
        a,
        c,
        e
      ), v = t.memoizedState), (g = na || zo(
        t,
        a,
        g,
        e,
        y,
        v,
        f
      ) || l !== null && l.dependencies !== null && Ku(l.dependencies)) ? (m || typeof n.UNSAFE_componentWillUpdate != "function" && typeof n.componentWillUpdate != "function" || (typeof n.componentWillUpdate == "function" && n.componentWillUpdate(e, v, f), typeof n.UNSAFE_componentWillUpdate == "function" && n.UNSAFE_componentWillUpdate(
        e,
        v,
        f
      )), typeof n.componentDidUpdate == "function" && (t.flags |= 4), typeof n.getSnapshotBeforeUpdate == "function" && (t.flags |= 1024)) : (typeof n.componentDidUpdate != "function" || i === l.memoizedProps && y === l.memoizedState || (t.flags |= 4), typeof n.getSnapshotBeforeUpdate != "function" || i === l.memoizedProps && y === l.memoizedState || (t.flags |= 1024), t.memoizedProps = e, t.memoizedState = v), n.props = e, n.state = v, n.context = f, e = g) : (typeof n.componentDidUpdate != "function" || i === l.memoizedProps && y === l.memoizedState || (t.flags |= 4), typeof n.getSnapshotBeforeUpdate != "function" || i === l.memoizedProps && y === l.memoizedState || (t.flags |= 1024), e = !1);
    }
    return n = e, dn(l, t), e = (t.flags & 128) !== 0, n || e ? (n = t.stateNode, a = e && typeof a.getDerivedStateFromError != "function" ? null : n.render(), t.flags |= 1, l !== null && e ? (t.child = Ba(
      t,
      l.child,
      null,
      u
    ), t.child = Ba(
      t,
      null,
      a,
      u
    )) : Ll(l, t, a, u), t.memoizedState = n.state, l = t.child) : l = Vt(
      l,
      t,
      u
    ), l;
  }
  function Bo(l, t, a, e) {
    return Na(), t.flags |= 256, Ll(l, t, a, e), t.child;
  }
  var rc = {
    dehydrated: null,
    treeContext: null,
    retryLane: 0,
    hydrationErrors: null
  };
  function hc(l) {
    return { baseLanes: l, cachePool: _s() };
  }
  function mc(l, t, a) {
    return l = l !== null ? l.childLanes & ~a : 0, t && (l |= rt), l;
  }
  function Yo(l, t, a) {
    var e = t.pendingProps, u = !1, n = (t.flags & 128) !== 0, i;
    if ((i = n) || (i = l !== null && l.memoizedState === null ? !1 : (Ol.current & 2) !== 0), i && (u = !0, t.flags &= -129), i = (t.flags & 32) !== 0, t.flags &= -33, l === null) {
      if (nl) {
        if (u ? fa(t) : sa(), (l = gl) ? (l = Jd(
          l,
          pt
        ), l = l !== null && l.data !== "&" ? l : null, l !== null && (t.memoizedState = {
          dehydrated: l,
          treeContext: ta !== null ? { id: Dt, overflow: Ut } : null,
          retryLane: 536870912,
          hydrationErrors: null
        }, a = vs(l), a.return = t, t.child = a, Zl = t, gl = null)) : l = null, l === null) throw ea(t);
        return kc(l) ? t.lanes = 32 : t.lanes = 536870912, null;
      }
      var c = e.children;
      return e = e.fallback, u ? (sa(), u = t.mode, c = rn(
        { mode: "hidden", children: c },
        u
      ), e = Ua(
        e,
        u,
        a,
        null
      ), c.return = t, e.return = t, c.sibling = e, t.child = c, e = t.child, e.memoizedState = hc(a), e.childLanes = mc(
        l,
        i,
        a
      ), t.memoizedState = rc, lu(null, e)) : (fa(t), yc(t, c));
    }
    var f = l.memoizedState;
    if (f !== null && (c = f.dehydrated, c !== null)) {
      if (n)
        t.flags & 256 ? (fa(t), t.flags &= -257, t = vc(
          l,
          t,
          a
        )) : t.memoizedState !== null ? (sa(), t.child = l.child, t.flags |= 128, t = null) : (sa(), c = e.fallback, u = t.mode, e = rn(
          { mode: "visible", children: e.children },
          u
        ), c = Ua(
          c,
          u,
          a,
          null
        ), c.flags |= 2, e.return = t, c.return = t, e.sibling = c, t.child = e, Ba(
          t,
          l.child,
          null,
          a
        ), e = t.child, e.memoizedState = hc(a), e.childLanes = mc(
          l,
          i,
          a
        ), t.memoizedState = rc, t = lu(null, e));
      else if (fa(t), kc(c)) {
        if (i = c.nextSibling && c.nextSibling.dataset, i) var m = i.dgst;
        i = m, e = Error(d(419)), e.stack = "", e.digest = i, Ze({ value: e, source: null, stack: null }), t = vc(
          l,
          t,
          a
        );
      } else if (Nl || ne(l, t, a, !1), i = (a & l.childLanes) !== 0, Nl || i) {
        if (i = vl, i !== null && (e = Ef(i, a), e !== 0 && e !== f.retryLane))
          throw f.retryLane = e, Da(l, e), tt(i, l, e), oc;
        $c(c) || zn(), t = vc(
          l,
          t,
          a
        );
      } else
        $c(c) ? (t.flags |= 192, t.child = l.child, t = null) : (l = f.treeContext, gl = Tt(
          c.nextSibling
        ), Zl = t, nl = !0, aa = null, pt = !1, l !== null && bs(t, l), t = yc(
          t,
          e.children
        ), t.flags |= 4096);
      return t;
    }
    return u ? (sa(), c = e.fallback, u = t.mode, f = l.child, m = f.sibling, e = Bt(f, {
      mode: "hidden",
      children: e.children
    }), e.subtreeFlags = f.subtreeFlags & 65011712, m !== null ? c = Bt(
      m,
      c
    ) : (c = Ua(
      c,
      u,
      a,
      null
    ), c.flags |= 2), c.return = t, e.return = t, e.sibling = c, t.child = e, lu(null, e), e = t.child, c = l.child.memoizedState, c === null ? c = hc(a) : (u = c.cachePool, u !== null ? (f = Dl._currentValue, u = u.parent !== f ? { parent: f, pool: f } : u) : u = _s(), c = {
      baseLanes: c.baseLanes | a,
      cachePool: u
    }), e.memoizedState = c, e.childLanes = mc(
      l,
      i,
      a
    ), t.memoizedState = rc, lu(l.child, e)) : (fa(t), a = l.child, l = a.sibling, a = Bt(a, {
      mode: "visible",
      children: e.children
    }), a.return = t, a.sibling = null, l !== null && (i = t.deletions, i === null ? (t.deletions = [l], t.flags |= 16) : i.push(l)), t.child = a, t.memoizedState = null, a);
  }
  function yc(l, t) {
    return t = rn(
      { mode: "visible", children: t },
      l.mode
    ), t.return = l, l.child = t;
  }
  function rn(l, t) {
    return l = ft(22, l, null, t), l.lanes = 0, l;
  }
  function vc(l, t, a) {
    return Ba(t, l.child, null, a), l = yc(
      t,
      t.pendingProps.children
    ), l.flags |= 2, t.memoizedState = null, l;
  }
  function Go(l, t, a) {
    l.lanes |= t;
    var e = l.alternate;
    e !== null && (e.lanes |= t), Ni(l.return, t, a);
  }
  function gc(l, t, a, e, u, n) {
    var i = l.memoizedState;
    i === null ? l.memoizedState = {
      isBackwards: t,
      rendering: null,
      renderingStartTime: 0,
      last: e,
      tail: a,
      tailMode: u,
      treeForkCount: n
    } : (i.isBackwards = t, i.rendering = null, i.renderingStartTime = 0, i.last = e, i.tail = a, i.tailMode = u, i.treeForkCount = n);
  }
  function Xo(l, t, a) {
    var e = t.pendingProps, u = e.revealOrder, n = e.tail;
    e = e.children;
    var i = Ol.current, c = (i & 2) !== 0;
    if (c ? (i = i & 1 | 2, t.flags |= 128) : i &= 1, O(Ol, i), Ll(l, t, e, a), e = nl ? Qe : 0, !c && l !== null && (l.flags & 128) !== 0)
      l: for (l = t.child; l !== null; ) {
        if (l.tag === 13)
          l.memoizedState !== null && Go(l, a, t);
        else if (l.tag === 19)
          Go(l, a, t);
        else if (l.child !== null) {
          l.child.return = l, l = l.child;
          continue;
        }
        if (l === t) break l;
        for (; l.sibling === null; ) {
          if (l.return === null || l.return === t)
            break l;
          l = l.return;
        }
        l.sibling.return = l.return, l = l.sibling;
      }
    switch (u) {
      case "forwards":
        for (a = t.child, u = null; a !== null; )
          l = a.alternate, l !== null && Pu(l) === null && (u = a), a = a.sibling;
        a = u, a === null ? (u = t.child, t.child = null) : (u = a.sibling, a.sibling = null), gc(
          t,
          !1,
          u,
          a,
          n,
          e
        );
        break;
      case "backwards":
      case "unstable_legacy-backwards":
        for (a = null, u = t.child, t.child = null; u !== null; ) {
          if (l = u.alternate, l !== null && Pu(l) === null) {
            t.child = u;
            break;
          }
          l = u.sibling, u.sibling = a, a = u, u = l;
        }
        gc(
          t,
          !0,
          a,
          null,
          n,
          e
        );
        break;
      case "together":
        gc(
          t,
          !1,
          null,
          null,
          void 0,
          e
        );
        break;
      default:
        t.memoizedState = null;
    }
    return t.child;
  }
  function Vt(l, t, a) {
    if (l !== null && (t.dependencies = l.dependencies), ra |= t.lanes, (a & t.childLanes) === 0)
      if (l !== null) {
        if (ne(
          l,
          t,
          a,
          !1
        ), (a & t.childLanes) === 0)
          return null;
      } else return null;
    if (l !== null && t.child !== l.child)
      throw Error(d(153));
    if (t.child !== null) {
      for (l = t.child, a = Bt(l, l.pendingProps), t.child = a, a.return = t; l.sibling !== null; )
        l = l.sibling, a = a.sibling = Bt(l, l.pendingProps), a.return = t;
      a.sibling = null;
    }
    return t.child;
  }
  function Sc(l, t) {
    return (l.lanes & t) !== 0 ? !0 : (l = l.dependencies, !!(l !== null && Ku(l)));
  }
  function lh(l, t, a) {
    switch (t.tag) {
      case 3:
        Xl(t, t.stateNode.containerInfo), ua(t, Dl, l.memoizedState.cache), Na();
        break;
      case 27:
      case 5:
        xe(t);
        break;
      case 4:
        Xl(t, t.stateNode.containerInfo);
        break;
      case 10:
        ua(
          t,
          t.type,
          t.memoizedProps.value
        );
        break;
      case 31:
        if (t.memoizedState !== null)
          return t.flags |= 128, Vi(t), null;
        break;
      case 13:
        var e = t.memoizedState;
        if (e !== null)
          return e.dehydrated !== null ? (fa(t), t.flags |= 128, null) : (a & t.child.childLanes) !== 0 ? Yo(l, t, a) : (fa(t), l = Vt(
            l,
            t,
            a
          ), l !== null ? l.sibling : null);
        fa(t);
        break;
      case 19:
        var u = (l.flags & 128) !== 0;
        if (e = (a & t.childLanes) !== 0, e || (ne(
          l,
          t,
          a,
          !1
        ), e = (a & t.childLanes) !== 0), u) {
          if (e)
            return Xo(
              l,
              t,
              a
            );
          t.flags |= 128;
        }
        if (u = t.memoizedState, u !== null && (u.rendering = null, u.tail = null, u.lastEffect = null), O(Ol, Ol.current), e) break;
        return null;
      case 22:
        return t.lanes = 0, Ho(
          l,
          t,
          a,
          t.pendingProps
        );
      case 24:
        ua(t, Dl, l.memoizedState.cache);
    }
    return Vt(l, t, a);
  }
  function Qo(l, t, a) {
    if (l !== null)
      if (l.memoizedProps !== t.pendingProps)
        Nl = !0;
      else {
        if (!Sc(l, a) && (t.flags & 128) === 0)
          return Nl = !1, lh(
            l,
            t,
            a
          );
        Nl = (l.flags & 131072) !== 0;
      }
    else
      Nl = !1, nl && (t.flags & 1048576) !== 0 && Ss(t, Qe, t.index);
    switch (t.lanes = 0, t.tag) {
      case 16:
        l: {
          var e = t.pendingProps;
          if (l = qa(t.elementType), t.type = l, typeof l == "function")
            Ei(l) ? (e = Ga(l, e), t.tag = 1, t = jo(
              null,
              t,
              l,
              e,
              a
            )) : (t.tag = 0, t = dc(
              null,
              t,
              l,
              e,
              a
            ));
          else {
            if (l != null) {
              var u = l.$$typeof;
              if (u === pl) {
                t.tag = 11, t = Do(
                  null,
                  t,
                  l,
                  e,
                  a
                );
                break l;
              } else if (u === F) {
                t.tag = 14, t = Uo(
                  null,
                  t,
                  l,
                  e,
                  a
                );
                break l;
              }
            }
            throw t = At(l) || l, Error(d(306, t, ""));
          }
        }
        return t;
      case 0:
        return dc(
          l,
          t,
          t.type,
          t.pendingProps,
          a
        );
      case 1:
        return e = t.type, u = Ga(
          e,
          t.pendingProps
        ), jo(
          l,
          t,
          e,
          u,
          a
        );
      case 3:
        l: {
          if (Xl(
            t,
            t.stateNode.containerInfo
          ), l === null) throw Error(d(387));
          e = t.pendingProps;
          var n = t.memoizedState;
          u = n.element, Yi(l, t), $e(t, e, null, a);
          var i = t.memoizedState;
          if (e = i.cache, ua(t, Dl, e), e !== n.cache && Hi(
            t,
            [Dl],
            a,
            !0
          ), We(), e = i.element, n.isDehydrated)
            if (n = {
              element: e,
              isDehydrated: !1,
              cache: i.cache
            }, t.updateQueue.baseState = n, t.memoizedState = n, t.flags & 256) {
              t = Bo(
                l,
                t,
                e,
                a
              );
              break l;
            } else if (e !== u) {
              u = gt(
                Error(d(424)),
                t
              ), Ze(u), t = Bo(
                l,
                t,
                e,
                a
              );
              break l;
            } else {
              switch (l = t.stateNode.containerInfo, l.nodeType) {
                case 9:
                  l = l.body;
                  break;
                default:
                  l = l.nodeName === "HTML" ? l.ownerDocument.body : l;
              }
              for (gl = Tt(l.firstChild), Zl = t, nl = !0, aa = null, pt = !0, a = Ns(
                t,
                null,
                e,
                a
              ), t.child = a; a; )
                a.flags = a.flags & -3 | 4096, a = a.sibling;
            }
          else {
            if (Na(), e === u) {
              t = Vt(
                l,
                t,
                a
              );
              break l;
            }
            Ll(l, t, e, a);
          }
          t = t.child;
        }
        return t;
      case 26:
        return dn(l, t), l === null ? (a = Id(
          t.type,
          null,
          t.pendingProps,
          null
        )) ? t.memoizedState = a : nl || (a = t.type, l = t.pendingProps, e = Mn(
          J.current
        ).createElement(a), e[Ql] = t, e[$l] = l, Kl(e, a, l), jl(e), t.stateNode = e) : t.memoizedState = Id(
          t.type,
          l.memoizedProps,
          t.pendingProps,
          l.memoizedState
        ), null;
      case 27:
        return xe(t), l === null && nl && (e = t.stateNode = $d(
          t.type,
          t.pendingProps,
          J.current
        ), Zl = t, pt = !0, u = gl, ga(t.type) ? (Fc = u, gl = Tt(e.firstChild)) : gl = u), Ll(
          l,
          t,
          t.pendingProps.children,
          a
        ), dn(l, t), l === null && (t.flags |= 4194304), t.child;
      case 5:
        return l === null && nl && ((u = e = gl) && (e = Uh(
          e,
          t.type,
          t.pendingProps,
          pt
        ), e !== null ? (t.stateNode = e, Zl = t, gl = Tt(e.firstChild), pt = !1, u = !0) : u = !1), u || ea(t)), xe(t), u = t.type, n = t.pendingProps, i = l !== null ? l.memoizedProps : null, e = n.children, Jc(u, n) ? e = null : i !== null && Jc(u, i) && (t.flags |= 32), t.memoizedState !== null && (u = Ki(
          l,
          t,
          K0,
          null,
          null,
          a
        ), yu._currentValue = u), dn(l, t), Ll(l, t, e, a), t.child;
      case 6:
        return l === null && nl && ((l = a = gl) && (a = Nh(
          a,
          t.pendingProps,
          pt
        ), a !== null ? (t.stateNode = a, Zl = t, gl = null, l = !0) : l = !1), l || ea(t)), null;
      case 13:
        return Yo(l, t, a);
      case 4:
        return Xl(
          t,
          t.stateNode.containerInfo
        ), e = t.pendingProps, l === null ? t.child = Ba(
          t,
          null,
          e,
          a
        ) : Ll(l, t, e, a), t.child;
      case 11:
        return Do(
          l,
          t,
          t.type,
          t.pendingProps,
          a
        );
      case 7:
        return Ll(
          l,
          t,
          t.pendingProps,
          a
        ), t.child;
      case 8:
        return Ll(
          l,
          t,
          t.pendingProps.children,
          a
        ), t.child;
      case 12:
        return Ll(
          l,
          t,
          t.pendingProps.children,
          a
        ), t.child;
      case 10:
        return e = t.pendingProps, ua(t, t.type, e.value), Ll(l, t, e.children, a), t.child;
      case 9:
        return u = t.type._context, e = t.pendingProps.children, Ca(t), u = Vl(u), e = e(u), t.flags |= 1, Ll(l, t, e, a), t.child;
      case 14:
        return Uo(
          l,
          t,
          t.type,
          t.pendingProps,
          a
        );
      case 15:
        return No(
          l,
          t,
          t.type,
          t.pendingProps,
          a
        );
      case 19:
        return Xo(l, t, a);
      case 31:
        return P0(l, t, a);
      case 22:
        return Ho(
          l,
          t,
          a,
          t.pendingProps
        );
      case 24:
        return Ca(t), e = Vl(Dl), l === null ? (u = qi(), u === null && (u = vl, n = Ci(), u.pooledCache = n, n.refCount++, n !== null && (u.pooledCacheLanes |= a), u = n), t.memoizedState = { parent: e, cache: u }, Bi(t), ua(t, Dl, u)) : ((l.lanes & a) !== 0 && (Yi(l, t), $e(t, null, null, a), We()), u = l.memoizedState, n = t.memoizedState, u.parent !== e ? (u = { parent: e, cache: e }, t.memoizedState = u, t.lanes === 0 && (t.memoizedState = t.updateQueue.baseState = u), ua(t, Dl, e)) : (e = n.cache, ua(t, Dl, e), e !== u.cache && Hi(
          t,
          [Dl],
          a,
          !0
        ))), Ll(
          l,
          t,
          t.pendingProps.children,
          a
        ), t.child;
      case 29:
        throw t.pendingProps;
    }
    throw Error(d(156, t.tag));
  }
  function Lt(l) {
    l.flags |= 4;
  }
  function bc(l, t, a, e, u) {
    if ((t = (l.mode & 32) !== 0) && (t = !1), t) {
      if (l.flags |= 16777216, (u & 335544128) === u)
        if (l.stateNode.complete) l.flags |= 8192;
        else if (md()) l.flags |= 8192;
        else
          throw ja = $u, ji;
    } else l.flags &= -16777217;
  }
  function Zo(l, t) {
    if (t.type !== "stylesheet" || (t.state.loading & 4) !== 0)
      l.flags &= -16777217;
    else if (l.flags |= 16777216, !er(t))
      if (md()) l.flags |= 8192;
      else
        throw ja = $u, ji;
  }
  function hn(l, t) {
    t !== null && (l.flags |= 4), l.flags & 16384 && (t = l.tag !== 22 ? pf() : 536870912, l.lanes |= t, ge |= t);
  }
  function tu(l, t) {
    if (!nl)
      switch (l.tailMode) {
        case "hidden":
          t = l.tail;
          for (var a = null; t !== null; )
            t.alternate !== null && (a = t), t = t.sibling;
          a === null ? l.tail = null : a.sibling = null;
          break;
        case "collapsed":
          a = l.tail;
          for (var e = null; a !== null; )
            a.alternate !== null && (e = a), a = a.sibling;
          e === null ? t || l.tail === null ? l.tail = null : l.tail.sibling = null : e.sibling = null;
      }
  }
  function Sl(l) {
    var t = l.alternate !== null && l.alternate.child === l.child, a = 0, e = 0;
    if (t)
      for (var u = l.child; u !== null; )
        a |= u.lanes | u.childLanes, e |= u.subtreeFlags & 65011712, e |= u.flags & 65011712, u.return = l, u = u.sibling;
    else
      for (u = l.child; u !== null; )
        a |= u.lanes | u.childLanes, e |= u.subtreeFlags, e |= u.flags, u.return = l, u = u.sibling;
    return l.subtreeFlags |= e, l.childLanes = a, t;
  }
  function th(l, t, a) {
    var e = t.pendingProps;
    switch (Oi(t), t.tag) {
      case 16:
      case 15:
      case 0:
      case 11:
      case 7:
      case 8:
      case 12:
      case 9:
      case 14:
        return Sl(t), null;
      case 1:
        return Sl(t), null;
      case 3:
        return a = t.stateNode, e = null, l !== null && (e = l.memoizedState.cache), t.memoizedState.cache !== e && (t.flags |= 2048), Xt(Dl), Al(), a.pendingContext && (a.context = a.pendingContext, a.pendingContext = null), (l === null || l.child === null) && (ue(t) ? Lt(t) : l === null || l.memoizedState.isDehydrated && (t.flags & 256) === 0 || (t.flags |= 1024, Di())), Sl(t), null;
      case 26:
        var u = t.type, n = t.memoizedState;
        return l === null ? (Lt(t), n !== null ? (Sl(t), Zo(t, n)) : (Sl(t), bc(
          t,
          u,
          null,
          e,
          a
        ))) : n ? n !== l.memoizedState ? (Lt(t), Sl(t), Zo(t, n)) : (Sl(t), t.flags &= -16777217) : (l = l.memoizedProps, l !== e && Lt(t), Sl(t), bc(
          t,
          u,
          l,
          e,
          a
        )), null;
      case 27:
        if (Eu(t), a = J.current, u = t.type, l !== null && t.stateNode != null)
          l.memoizedProps !== e && Lt(t);
        else {
          if (!e) {
            if (t.stateNode === null)
              throw Error(d(166));
            return Sl(t), null;
          }
          l = U.current, ue(t) ? ps(t) : (l = $d(u, e, a), t.stateNode = l, Lt(t));
        }
        return Sl(t), null;
      case 5:
        if (Eu(t), u = t.type, l !== null && t.stateNode != null)
          l.memoizedProps !== e && Lt(t);
        else {
          if (!e) {
            if (t.stateNode === null)
              throw Error(d(166));
            return Sl(t), null;
          }
          if (n = U.current, ue(t))
            ps(t);
          else {
            var i = Mn(
              J.current
            );
            switch (n) {
              case 1:
                n = i.createElementNS(
                  "http://www.w3.org/2000/svg",
                  u
                );
                break;
              case 2:
                n = i.createElementNS(
                  "http://www.w3.org/1998/Math/MathML",
                  u
                );
                break;
              default:
                switch (u) {
                  case "svg":
                    n = i.createElementNS(
                      "http://www.w3.org/2000/svg",
                      u
                    );
                    break;
                  case "math":
                    n = i.createElementNS(
                      "http://www.w3.org/1998/Math/MathML",
                      u
                    );
                    break;
                  case "script":
                    n = i.createElement("div"), n.innerHTML = "<script><\/script>", n = n.removeChild(
                      n.firstChild
                    );
                    break;
                  case "select":
                    n = typeof e.is == "string" ? i.createElement("select", {
                      is: e.is
                    }) : i.createElement("select"), e.multiple ? n.multiple = !0 : e.size && (n.size = e.size);
                    break;
                  default:
                    n = typeof e.is == "string" ? i.createElement(u, { is: e.is }) : i.createElement(u);
                }
            }
            n[Ql] = t, n[$l] = e;
            l: for (i = t.child; i !== null; ) {
              if (i.tag === 5 || i.tag === 6)
                n.appendChild(i.stateNode);
              else if (i.tag !== 4 && i.tag !== 27 && i.child !== null) {
                i.child.return = i, i = i.child;
                continue;
              }
              if (i === t) break l;
              for (; i.sibling === null; ) {
                if (i.return === null || i.return === t)
                  break l;
                i = i.return;
              }
              i.sibling.return = i.return, i = i.sibling;
            }
            t.stateNode = n;
            l: switch (Kl(n, u, e), u) {
              case "button":
              case "input":
              case "select":
              case "textarea":
                e = !!e.autoFocus;
                break l;
              case "img":
                e = !0;
                break l;
              default:
                e = !1;
            }
            e && Lt(t);
          }
        }
        return Sl(t), bc(
          t,
          t.type,
          l === null ? null : l.memoizedProps,
          t.pendingProps,
          a
        ), null;
      case 6:
        if (l && t.stateNode != null)
          l.memoizedProps !== e && Lt(t);
        else {
          if (typeof e != "string" && t.stateNode === null)
            throw Error(d(166));
          if (l = J.current, ue(t)) {
            if (l = t.stateNode, a = t.memoizedProps, e = null, u = Zl, u !== null)
              switch (u.tag) {
                case 27:
                case 5:
                  e = u.memoizedProps;
              }
            l[Ql] = t, l = !!(l.nodeValue === a || e !== null && e.suppressHydrationWarning === !0 || Yd(l.nodeValue, a)), l || ea(t, !0);
          } else
            l = Mn(l).createTextNode(
              e
            ), l[Ql] = t, t.stateNode = l;
        }
        return Sl(t), null;
      case 31:
        if (a = t.memoizedState, l === null || l.memoizedState !== null) {
          if (e = ue(t), a !== null) {
            if (l === null) {
              if (!e) throw Error(d(318));
              if (l = t.memoizedState, l = l !== null ? l.dehydrated : null, !l) throw Error(d(557));
              l[Ql] = t;
            } else
              Na(), (t.flags & 128) === 0 && (t.memoizedState = null), t.flags |= 4;
            Sl(t), l = !1;
          } else
            a = Di(), l !== null && l.memoizedState !== null && (l.memoizedState.hydrationErrors = a), l = !0;
          if (!l)
            return t.flags & 256 ? (ot(t), t) : (ot(t), null);
          if ((t.flags & 128) !== 0)
            throw Error(d(558));
        }
        return Sl(t), null;
      case 13:
        if (e = t.memoizedState, l === null || l.memoizedState !== null && l.memoizedState.dehydrated !== null) {
          if (u = ue(t), e !== null && e.dehydrated !== null) {
            if (l === null) {
              if (!u) throw Error(d(318));
              if (u = t.memoizedState, u = u !== null ? u.dehydrated : null, !u) throw Error(d(317));
              u[Ql] = t;
            } else
              Na(), (t.flags & 128) === 0 && (t.memoizedState = null), t.flags |= 4;
            Sl(t), u = !1;
          } else
            u = Di(), l !== null && l.memoizedState !== null && (l.memoizedState.hydrationErrors = u), u = !0;
          if (!u)
            return t.flags & 256 ? (ot(t), t) : (ot(t), null);
        }
        return ot(t), (t.flags & 128) !== 0 ? (t.lanes = a, t) : (a = e !== null, l = l !== null && l.memoizedState !== null, a && (e = t.child, u = null, e.alternate !== null && e.alternate.memoizedState !== null && e.alternate.memoizedState.cachePool !== null && (u = e.alternate.memoizedState.cachePool.pool), n = null, e.memoizedState !== null && e.memoizedState.cachePool !== null && (n = e.memoizedState.cachePool.pool), n !== u && (e.flags |= 2048)), a !== l && a && (t.child.flags |= 8192), hn(t, t.updateQueue), Sl(t), null);
      case 4:
        return Al(), l === null && Qc(t.stateNode.containerInfo), Sl(t), null;
      case 10:
        return Xt(t.type), Sl(t), null;
      case 19:
        if (T(Ol), e = t.memoizedState, e === null) return Sl(t), null;
        if (u = (t.flags & 128) !== 0, n = e.rendering, n === null)
          if (u) tu(e, !1);
          else {
            if (xl !== 0 || l !== null && (l.flags & 128) !== 0)
              for (l = t.child; l !== null; ) {
                if (n = Pu(l), n !== null) {
                  for (t.flags |= 128, tu(e, !1), l = n.updateQueue, t.updateQueue = l, hn(t, l), t.subtreeFlags = 0, l = a, a = t.child; a !== null; )
                    ys(a, l), a = a.sibling;
                  return O(
                    Ol,
                    Ol.current & 1 | 2
                  ), nl && Yt(t, e.treeForkCount), t.child;
                }
                l = l.sibling;
              }
            e.tail !== null && ut() > Sn && (t.flags |= 128, u = !0, tu(e, !1), t.lanes = 4194304);
          }
        else {
          if (!u)
            if (l = Pu(n), l !== null) {
              if (t.flags |= 128, u = !0, l = l.updateQueue, t.updateQueue = l, hn(t, l), tu(e, !0), e.tail === null && e.tailMode === "hidden" && !n.alternate && !nl)
                return Sl(t), null;
            } else
              2 * ut() - e.renderingStartTime > Sn && a !== 536870912 && (t.flags |= 128, u = !0, tu(e, !1), t.lanes = 4194304);
          e.isBackwards ? (n.sibling = t.child, t.child = n) : (l = e.last, l !== null ? l.sibling = n : t.child = n, e.last = n);
        }
        return e.tail !== null ? (l = e.tail, e.rendering = l, e.tail = l.sibling, e.renderingStartTime = ut(), l.sibling = null, a = Ol.current, O(
          Ol,
          u ? a & 1 | 2 : a & 1
        ), nl && Yt(t, e.treeForkCount), l) : (Sl(t), null);
      case 22:
      case 23:
        return ot(t), Zi(), e = t.memoizedState !== null, l !== null ? l.memoizedState !== null !== e && (t.flags |= 8192) : e && (t.flags |= 8192), e ? (a & 536870912) !== 0 && (t.flags & 128) === 0 && (Sl(t), t.subtreeFlags & 6 && (t.flags |= 8192)) : Sl(t), a = t.updateQueue, a !== null && hn(t, a.retryQueue), a = null, l !== null && l.memoizedState !== null && l.memoizedState.cachePool !== null && (a = l.memoizedState.cachePool.pool), e = null, t.memoizedState !== null && t.memoizedState.cachePool !== null && (e = t.memoizedState.cachePool.pool), e !== a && (t.flags |= 2048), l !== null && T(Ra), null;
      case 24:
        return a = null, l !== null && (a = l.memoizedState.cache), t.memoizedState.cache !== a && (t.flags |= 2048), Xt(Dl), Sl(t), null;
      case 25:
        return null;
      case 30:
        return null;
    }
    throw Error(d(156, t.tag));
  }
  function ah(l, t) {
    switch (Oi(t), t.tag) {
      case 1:
        return l = t.flags, l & 65536 ? (t.flags = l & -65537 | 128, t) : null;
      case 3:
        return Xt(Dl), Al(), l = t.flags, (l & 65536) !== 0 && (l & 128) === 0 ? (t.flags = l & -65537 | 128, t) : null;
      case 26:
      case 27:
      case 5:
        return Eu(t), null;
      case 31:
        if (t.memoizedState !== null) {
          if (ot(t), t.alternate === null)
            throw Error(d(340));
          Na();
        }
        return l = t.flags, l & 65536 ? (t.flags = l & -65537 | 128, t) : null;
      case 13:
        if (ot(t), l = t.memoizedState, l !== null && l.dehydrated !== null) {
          if (t.alternate === null)
            throw Error(d(340));
          Na();
        }
        return l = t.flags, l & 65536 ? (t.flags = l & -65537 | 128, t) : null;
      case 19:
        return T(Ol), null;
      case 4:
        return Al(), null;
      case 10:
        return Xt(t.type), null;
      case 22:
      case 23:
        return ot(t), Zi(), l !== null && T(Ra), l = t.flags, l & 65536 ? (t.flags = l & -65537 | 128, t) : null;
      case 24:
        return Xt(Dl), null;
      case 25:
        return null;
      default:
        return null;
    }
  }
  function Vo(l, t) {
    switch (Oi(t), t.tag) {
      case 3:
        Xt(Dl), Al();
        break;
      case 26:
      case 27:
      case 5:
        Eu(t);
        break;
      case 4:
        Al();
        break;
      case 31:
        t.memoizedState !== null && ot(t);
        break;
      case 13:
        ot(t);
        break;
      case 19:
        T(Ol);
        break;
      case 10:
        Xt(t.type);
        break;
      case 22:
      case 23:
        ot(t), Zi(), l !== null && T(Ra);
        break;
      case 24:
        Xt(Dl);
    }
  }
  function au(l, t) {
    try {
      var a = t.updateQueue, e = a !== null ? a.lastEffect : null;
      if (e !== null) {
        var u = e.next;
        a = u;
        do {
          if ((a.tag & l) === l) {
            e = void 0;
            var n = a.create, i = a.inst;
            e = n(), i.destroy = e;
          }
          a = a.next;
        } while (a !== u);
      }
    } catch (c) {
      rl(t, t.return, c);
    }
  }
  function oa(l, t, a) {
    try {
      var e = t.updateQueue, u = e !== null ? e.lastEffect : null;
      if (u !== null) {
        var n = u.next;
        e = n;
        do {
          if ((e.tag & l) === l) {
            var i = e.inst, c = i.destroy;
            if (c !== void 0) {
              i.destroy = void 0, u = t;
              var f = a, m = c;
              try {
                m();
              } catch (g) {
                rl(
                  u,
                  f,
                  g
                );
              }
            }
          }
          e = e.next;
        } while (e !== n);
      }
    } catch (g) {
      rl(t, t.return, g);
    }
  }
  function Lo(l) {
    var t = l.updateQueue;
    if (t !== null) {
      var a = l.stateNode;
      try {
        Cs(t, a);
      } catch (e) {
        rl(l, l.return, e);
      }
    }
  }
  function Ko(l, t, a) {
    a.props = Ga(
      l.type,
      l.memoizedProps
    ), a.state = l.memoizedState;
    try {
      a.componentWillUnmount();
    } catch (e) {
      rl(l, t, e);
    }
  }
  function eu(l, t) {
    try {
      var a = l.ref;
      if (a !== null) {
        switch (l.tag) {
          case 26:
          case 27:
          case 5:
            var e = l.stateNode;
            break;
          case 30:
            e = l.stateNode;
            break;
          default:
            e = l.stateNode;
        }
        typeof a == "function" ? l.refCleanup = a(e) : a.current = e;
      }
    } catch (u) {
      rl(l, t, u);
    }
  }
  function Nt(l, t) {
    var a = l.ref, e = l.refCleanup;
    if (a !== null)
      if (typeof e == "function")
        try {
          e();
        } catch (u) {
          rl(l, t, u);
        } finally {
          l.refCleanup = null, l = l.alternate, l != null && (l.refCleanup = null);
        }
      else if (typeof a == "function")
        try {
          a(null);
        } catch (u) {
          rl(l, t, u);
        }
      else a.current = null;
  }
  function Jo(l) {
    var t = l.type, a = l.memoizedProps, e = l.stateNode;
    try {
      l: switch (t) {
        case "button":
        case "input":
        case "select":
        case "textarea":
          a.autoFocus && e.focus();
          break l;
        case "img":
          a.src ? e.src = a.src : a.srcSet && (e.srcset = a.srcSet);
      }
    } catch (u) {
      rl(l, l.return, u);
    }
  }
  function pc(l, t, a) {
    try {
      var e = l.stateNode;
      Ah(e, l.type, a, t), e[$l] = t;
    } catch (u) {
      rl(l, l.return, u);
    }
  }
  function wo(l) {
    return l.tag === 5 || l.tag === 3 || l.tag === 26 || l.tag === 27 && ga(l.type) || l.tag === 4;
  }
  function zc(l) {
    l: for (; ; ) {
      for (; l.sibling === null; ) {
        if (l.return === null || wo(l.return)) return null;
        l = l.return;
      }
      for (l.sibling.return = l.return, l = l.sibling; l.tag !== 5 && l.tag !== 6 && l.tag !== 18; ) {
        if (l.tag === 27 && ga(l.type) || l.flags & 2 || l.child === null || l.tag === 4) continue l;
        l.child.return = l, l = l.child;
      }
      if (!(l.flags & 2)) return l.stateNode;
    }
  }
  function Tc(l, t, a) {
    var e = l.tag;
    if (e === 5 || e === 6)
      l = l.stateNode, t ? (a.nodeType === 9 ? a.body : a.nodeName === "HTML" ? a.ownerDocument.body : a).insertBefore(l, t) : (t = a.nodeType === 9 ? a.body : a.nodeName === "HTML" ? a.ownerDocument.body : a, t.appendChild(l), a = a._reactRootContainer, a != null || t.onclick !== null || (t.onclick = qt));
    else if (e !== 4 && (e === 27 && ga(l.type) && (a = l.stateNode, t = null), l = l.child, l !== null))
      for (Tc(l, t, a), l = l.sibling; l !== null; )
        Tc(l, t, a), l = l.sibling;
  }
  function mn(l, t, a) {
    var e = l.tag;
    if (e === 5 || e === 6)
      l = l.stateNode, t ? a.insertBefore(l, t) : a.appendChild(l);
    else if (e !== 4 && (e === 27 && ga(l.type) && (a = l.stateNode), l = l.child, l !== null))
      for (mn(l, t, a), l = l.sibling; l !== null; )
        mn(l, t, a), l = l.sibling;
  }
  function Wo(l) {
    var t = l.stateNode, a = l.memoizedProps;
    try {
      for (var e = l.type, u = t.attributes; u.length; )
        t.removeAttributeNode(u[0]);
      Kl(t, e, a), t[Ql] = l, t[$l] = a;
    } catch (n) {
      rl(l, l.return, n);
    }
  }
  var Kt = !1, Hl = !1, Ec = !1, $o = typeof WeakSet == "function" ? WeakSet : Set, Bl = null;
  function eh(l, t) {
    if (l = l.containerInfo, Lc = qn, l = is(l), vi(l)) {
      if ("selectionStart" in l)
        var a = {
          start: l.selectionStart,
          end: l.selectionEnd
        };
      else
        l: {
          a = (a = l.ownerDocument) && a.defaultView || window;
          var e = a.getSelection && a.getSelection();
          if (e && e.rangeCount !== 0) {
            a = e.anchorNode;
            var u = e.anchorOffset, n = e.focusNode;
            e = e.focusOffset;
            try {
              a.nodeType, n.nodeType;
            } catch {
              a = null;
              break l;
            }
            var i = 0, c = -1, f = -1, m = 0, g = 0, E = l, y = null;
            t: for (; ; ) {
              for (var v; E !== a || u !== 0 && E.nodeType !== 3 || (c = i + u), E !== n || e !== 0 && E.nodeType !== 3 || (f = i + e), E.nodeType === 3 && (i += E.nodeValue.length), (v = E.firstChild) !== null; )
                y = E, E = v;
              for (; ; ) {
                if (E === l) break t;
                if (y === a && ++m === u && (c = i), y === n && ++g === e && (f = i), (v = E.nextSibling) !== null) break;
                E = y, y = E.parentNode;
              }
              E = v;
            }
            a = c === -1 || f === -1 ? null : { start: c, end: f };
          } else a = null;
        }
      a = a || { start: 0, end: 0 };
    } else a = null;
    for (Kc = { focusedElem: l, selectionRange: a }, qn = !1, Bl = t; Bl !== null; )
      if (t = Bl, l = t.child, (t.subtreeFlags & 1028) !== 0 && l !== null)
        l.return = t, Bl = l;
      else
        for (; Bl !== null; ) {
          switch (t = Bl, n = t.alternate, l = t.flags, t.tag) {
            case 0:
              if ((l & 4) !== 0 && (l = t.updateQueue, l = l !== null ? l.events : null, l !== null))
                for (a = 0; a < l.length; a++)
                  u = l[a], u.ref.impl = u.nextImpl;
              break;
            case 11:
            case 15:
              break;
            case 1:
              if ((l & 1024) !== 0 && n !== null) {
                l = void 0, a = t, u = n.memoizedProps, n = n.memoizedState, e = a.stateNode;
                try {
                  var N = Ga(
                    a.type,
                    u
                  );
                  l = e.getSnapshotBeforeUpdate(
                    N,
                    n
                  ), e.__reactInternalSnapshotBeforeUpdate = l;
                } catch (j) {
                  rl(
                    a,
                    a.return,
                    j
                  );
                }
              }
              break;
            case 3:
              if ((l & 1024) !== 0) {
                if (l = t.stateNode.containerInfo, a = l.nodeType, a === 9)
                  Wc(l);
                else if (a === 1)
                  switch (l.nodeName) {
                    case "HEAD":
                    case "HTML":
                    case "BODY":
                      Wc(l);
                      break;
                    default:
                      l.textContent = "";
                  }
              }
              break;
            case 5:
            case 26:
            case 27:
            case 6:
            case 4:
            case 17:
              break;
            default:
              if ((l & 1024) !== 0) throw Error(d(163));
          }
          if (l = t.sibling, l !== null) {
            l.return = t.return, Bl = l;
            break;
          }
          Bl = t.return;
        }
  }
  function ko(l, t, a) {
    var e = a.flags;
    switch (a.tag) {
      case 0:
      case 11:
      case 15:
        wt(l, a), e & 4 && au(5, a);
        break;
      case 1:
        if (wt(l, a), e & 4)
          if (l = a.stateNode, t === null)
            try {
              l.componentDidMount();
            } catch (i) {
              rl(a, a.return, i);
            }
          else {
            var u = Ga(
              a.type,
              t.memoizedProps
            );
            t = t.memoizedState;
            try {
              l.componentDidUpdate(
                u,
                t,
                l.__reactInternalSnapshotBeforeUpdate
              );
            } catch (i) {
              rl(
                a,
                a.return,
                i
              );
            }
          }
        e & 64 && Lo(a), e & 512 && eu(a, a.return);
        break;
      case 3:
        if (wt(l, a), e & 64 && (l = a.updateQueue, l !== null)) {
          if (t = null, a.child !== null)
            switch (a.child.tag) {
              case 27:
              case 5:
                t = a.child.stateNode;
                break;
              case 1:
                t = a.child.stateNode;
            }
          try {
            Cs(l, t);
          } catch (i) {
            rl(a, a.return, i);
          }
        }
        break;
      case 27:
        t === null && e & 4 && Wo(a);
      case 26:
      case 5:
        wt(l, a), t === null && e & 4 && Jo(a), e & 512 && eu(a, a.return);
        break;
      case 12:
        wt(l, a);
        break;
      case 31:
        wt(l, a), e & 4 && Po(l, a);
        break;
      case 13:
        wt(l, a), e & 4 && ld(l, a), e & 64 && (l = a.memoizedState, l !== null && (l = l.dehydrated, l !== null && (a = rh.bind(
          null,
          a
        ), Hh(l, a))));
        break;
      case 22:
        if (e = a.memoizedState !== null || Kt, !e) {
          t = t !== null && t.memoizedState !== null || Hl, u = Kt;
          var n = Hl;
          Kt = e, (Hl = t) && !n ? Wt(
            l,
            a,
            (a.subtreeFlags & 8772) !== 0
          ) : wt(l, a), Kt = u, Hl = n;
        }
        break;
      case 30:
        break;
      default:
        wt(l, a);
    }
  }
  function Fo(l) {
    var t = l.alternate;
    t !== null && (l.alternate = null, Fo(t)), l.child = null, l.deletions = null, l.sibling = null, l.tag === 5 && (t = l.stateNode, t !== null && Pn(t)), l.stateNode = null, l.return = null, l.dependencies = null, l.memoizedProps = null, l.memoizedState = null, l.pendingProps = null, l.stateNode = null, l.updateQueue = null;
  }
  var zl = null, Fl = !1;
  function Jt(l, t, a) {
    for (a = a.child; a !== null; )
      Io(l, t, a), a = a.sibling;
  }
  function Io(l, t, a) {
    if (nt && typeof nt.onCommitFiberUnmount == "function")
      try {
        nt.onCommitFiberUnmount(Oe, a);
      } catch {
      }
    switch (a.tag) {
      case 26:
        Hl || Nt(a, t), Jt(
          l,
          t,
          a
        ), a.memoizedState ? a.memoizedState.count-- : a.stateNode && (a = a.stateNode, a.parentNode.removeChild(a));
        break;
      case 27:
        Hl || Nt(a, t);
        var e = zl, u = Fl;
        ga(a.type) && (zl = a.stateNode, Fl = !1), Jt(
          l,
          t,
          a
        ), ru(a.stateNode), zl = e, Fl = u;
        break;
      case 5:
        Hl || Nt(a, t);
      case 6:
        if (e = zl, u = Fl, zl = null, Jt(
          l,
          t,
          a
        ), zl = e, Fl = u, zl !== null)
          if (Fl)
            try {
              (zl.nodeType === 9 ? zl.body : zl.nodeName === "HTML" ? zl.ownerDocument.body : zl).removeChild(a.stateNode);
            } catch (n) {
              rl(
                a,
                t,
                n
              );
            }
          else
            try {
              zl.removeChild(a.stateNode);
            } catch (n) {
              rl(
                a,
                t,
                n
              );
            }
        break;
      case 18:
        zl !== null && (Fl ? (l = zl, Ld(
          l.nodeType === 9 ? l.body : l.nodeName === "HTML" ? l.ownerDocument.body : l,
          a.stateNode
        ), _e(l)) : Ld(zl, a.stateNode));
        break;
      case 4:
        e = zl, u = Fl, zl = a.stateNode.containerInfo, Fl = !0, Jt(
          l,
          t,
          a
        ), zl = e, Fl = u;
        break;
      case 0:
      case 11:
      case 14:
      case 15:
        oa(2, a, t), Hl || oa(4, a, t), Jt(
          l,
          t,
          a
        );
        break;
      case 1:
        Hl || (Nt(a, t), e = a.stateNode, typeof e.componentWillUnmount == "function" && Ko(
          a,
          t,
          e
        )), Jt(
          l,
          t,
          a
        );
        break;
      case 21:
        Jt(
          l,
          t,
          a
        );
        break;
      case 22:
        Hl = (e = Hl) || a.memoizedState !== null, Jt(
          l,
          t,
          a
        ), Hl = e;
        break;
      default:
        Jt(
          l,
          t,
          a
        );
    }
  }
  function Po(l, t) {
    if (t.memoizedState === null && (l = t.alternate, l !== null && (l = l.memoizedState, l !== null))) {
      l = l.dehydrated;
      try {
        _e(l);
      } catch (a) {
        rl(t, t.return, a);
      }
    }
  }
  function ld(l, t) {
    if (t.memoizedState === null && (l = t.alternate, l !== null && (l = l.memoizedState, l !== null && (l = l.dehydrated, l !== null))))
      try {
        _e(l);
      } catch (a) {
        rl(t, t.return, a);
      }
  }
  function uh(l) {
    switch (l.tag) {
      case 31:
      case 13:
      case 19:
        var t = l.stateNode;
        return t === null && (t = l.stateNode = new $o()), t;
      case 22:
        return l = l.stateNode, t = l._retryCache, t === null && (t = l._retryCache = new $o()), t;
      default:
        throw Error(d(435, l.tag));
    }
  }
  function yn(l, t) {
    var a = uh(l);
    t.forEach(function(e) {
      if (!a.has(e)) {
        a.add(e);
        var u = hh.bind(null, l, e);
        e.then(u, u);
      }
    });
  }
  function Il(l, t) {
    var a = t.deletions;
    if (a !== null)
      for (var e = 0; e < a.length; e++) {
        var u = a[e], n = l, i = t, c = i;
        l: for (; c !== null; ) {
          switch (c.tag) {
            case 27:
              if (ga(c.type)) {
                zl = c.stateNode, Fl = !1;
                break l;
              }
              break;
            case 5:
              zl = c.stateNode, Fl = !1;
              break l;
            case 3:
            case 4:
              zl = c.stateNode.containerInfo, Fl = !0;
              break l;
          }
          c = c.return;
        }
        if (zl === null) throw Error(d(160));
        Io(n, i, u), zl = null, Fl = !1, n = u.alternate, n !== null && (n.return = null), u.return = null;
      }
    if (t.subtreeFlags & 13886)
      for (t = t.child; t !== null; )
        td(t, l), t = t.sibling;
  }
  var xt = null;
  function td(l, t) {
    var a = l.alternate, e = l.flags;
    switch (l.tag) {
      case 0:
      case 11:
      case 14:
      case 15:
        Il(t, l), Pl(l), e & 4 && (oa(3, l, l.return), au(3, l), oa(5, l, l.return));
        break;
      case 1:
        Il(t, l), Pl(l), e & 512 && (Hl || a === null || Nt(a, a.return)), e & 64 && Kt && (l = l.updateQueue, l !== null && (e = l.callbacks, e !== null && (a = l.shared.hiddenCallbacks, l.shared.hiddenCallbacks = a === null ? e : a.concat(e))));
        break;
      case 26:
        var u = xt;
        if (Il(t, l), Pl(l), e & 512 && (Hl || a === null || Nt(a, a.return)), e & 4) {
          var n = a !== null ? a.memoizedState : null;
          if (e = l.memoizedState, a === null)
            if (e === null)
              if (l.stateNode === null) {
                l: {
                  e = l.type, a = l.memoizedProps, u = u.ownerDocument || u;
                  t: switch (e) {
                    case "title":
                      n = u.getElementsByTagName("title")[0], (!n || n[Ue] || n[Ql] || n.namespaceURI === "http://www.w3.org/2000/svg" || n.hasAttribute("itemprop")) && (n = u.createElement(e), u.head.insertBefore(
                        n,
                        u.querySelector("head > title")
                      )), Kl(n, e, a), n[Ql] = l, jl(n), e = n;
                      break l;
                    case "link":
                      var i = tr(
                        "link",
                        "href",
                        u
                      ).get(e + (a.href || ""));
                      if (i) {
                        for (var c = 0; c < i.length; c++)
                          if (n = i[c], n.getAttribute("href") === (a.href == null || a.href === "" ? null : a.href) && n.getAttribute("rel") === (a.rel == null ? null : a.rel) && n.getAttribute("title") === (a.title == null ? null : a.title) && n.getAttribute("crossorigin") === (a.crossOrigin == null ? null : a.crossOrigin)) {
                            i.splice(c, 1);
                            break t;
                          }
                      }
                      n = u.createElement(e), Kl(n, e, a), u.head.appendChild(n);
                      break;
                    case "meta":
                      if (i = tr(
                        "meta",
                        "content",
                        u
                      ).get(e + (a.content || ""))) {
                        for (c = 0; c < i.length; c++)
                          if (n = i[c], n.getAttribute("content") === (a.content == null ? null : "" + a.content) && n.getAttribute("name") === (a.name == null ? null : a.name) && n.getAttribute("property") === (a.property == null ? null : a.property) && n.getAttribute("http-equiv") === (a.httpEquiv == null ? null : a.httpEquiv) && n.getAttribute("charset") === (a.charSet == null ? null : a.charSet)) {
                            i.splice(c, 1);
                            break t;
                          }
                      }
                      n = u.createElement(e), Kl(n, e, a), u.head.appendChild(n);
                      break;
                    default:
                      throw Error(d(468, e));
                  }
                  n[Ql] = l, jl(n), e = n;
                }
                l.stateNode = e;
              } else
                ar(
                  u,
                  l.type,
                  l.stateNode
                );
            else
              l.stateNode = lr(
                u,
                e,
                l.memoizedProps
              );
          else
            n !== e ? (n === null ? a.stateNode !== null && (a = a.stateNode, a.parentNode.removeChild(a)) : n.count--, e === null ? ar(
              u,
              l.type,
              l.stateNode
            ) : lr(
              u,
              e,
              l.memoizedProps
            )) : e === null && l.stateNode !== null && pc(
              l,
              l.memoizedProps,
              a.memoizedProps
            );
        }
        break;
      case 27:
        Il(t, l), Pl(l), e & 512 && (Hl || a === null || Nt(a, a.return)), a !== null && e & 4 && pc(
          l,
          l.memoizedProps,
          a.memoizedProps
        );
        break;
      case 5:
        if (Il(t, l), Pl(l), e & 512 && (Hl || a === null || Nt(a, a.return)), l.flags & 32) {
          u = l.stateNode;
          try {
            Wa(u, "");
          } catch (N) {
            rl(l, l.return, N);
          }
        }
        e & 4 && l.stateNode != null && (u = l.memoizedProps, pc(
          l,
          u,
          a !== null ? a.memoizedProps : u
        )), e & 1024 && (Ec = !0);
        break;
      case 6:
        if (Il(t, l), Pl(l), e & 4) {
          if (l.stateNode === null)
            throw Error(d(162));
          e = l.memoizedProps, a = l.stateNode;
          try {
            a.nodeValue = e;
          } catch (N) {
            rl(l, l.return, N);
          }
        }
        break;
      case 3:
        if (Nn = null, u = xt, xt = Dn(t.containerInfo), Il(t, l), xt = u, Pl(l), e & 4 && a !== null && a.memoizedState.isDehydrated)
          try {
            _e(t.containerInfo);
          } catch (N) {
            rl(l, l.return, N);
          }
        Ec && (Ec = !1, ad(l));
        break;
      case 4:
        e = xt, xt = Dn(
          l.stateNode.containerInfo
        ), Il(t, l), Pl(l), xt = e;
        break;
      case 12:
        Il(t, l), Pl(l);
        break;
      case 31:
        Il(t, l), Pl(l), e & 4 && (e = l.updateQueue, e !== null && (l.updateQueue = null, yn(l, e)));
        break;
      case 13:
        Il(t, l), Pl(l), l.child.flags & 8192 && l.memoizedState !== null != (a !== null && a.memoizedState !== null) && (gn = ut()), e & 4 && (e = l.updateQueue, e !== null && (l.updateQueue = null, yn(l, e)));
        break;
      case 22:
        u = l.memoizedState !== null;
        var f = a !== null && a.memoizedState !== null, m = Kt, g = Hl;
        if (Kt = m || u, Hl = g || f, Il(t, l), Hl = g, Kt = m, Pl(l), e & 8192)
          l: for (t = l.stateNode, t._visibility = u ? t._visibility & -2 : t._visibility | 1, u && (a === null || f || Kt || Hl || Xa(l)), a = null, t = l; ; ) {
            if (t.tag === 5 || t.tag === 26) {
              if (a === null) {
                f = a = t;
                try {
                  if (n = f.stateNode, u)
                    i = n.style, typeof i.setProperty == "function" ? i.setProperty("display", "none", "important") : i.display = "none";
                  else {
                    c = f.stateNode;
                    var E = f.memoizedProps.style, y = E != null && E.hasOwnProperty("display") ? E.display : null;
                    c.style.display = y == null || typeof y == "boolean" ? "" : ("" + y).trim();
                  }
                } catch (N) {
                  rl(f, f.return, N);
                }
              }
            } else if (t.tag === 6) {
              if (a === null) {
                f = t;
                try {
                  f.stateNode.nodeValue = u ? "" : f.memoizedProps;
                } catch (N) {
                  rl(f, f.return, N);
                }
              }
            } else if (t.tag === 18) {
              if (a === null) {
                f = t;
                try {
                  var v = f.stateNode;
                  u ? Kd(v, !0) : Kd(f.stateNode, !1);
                } catch (N) {
                  rl(f, f.return, N);
                }
              }
            } else if ((t.tag !== 22 && t.tag !== 23 || t.memoizedState === null || t === l) && t.child !== null) {
              t.child.return = t, t = t.child;
              continue;
            }
            if (t === l) break l;
            for (; t.sibling === null; ) {
              if (t.return === null || t.return === l) break l;
              a === t && (a = null), t = t.return;
            }
            a === t && (a = null), t.sibling.return = t.return, t = t.sibling;
          }
        e & 4 && (e = l.updateQueue, e !== null && (a = e.retryQueue, a !== null && (e.retryQueue = null, yn(l, a))));
        break;
      case 19:
        Il(t, l), Pl(l), e & 4 && (e = l.updateQueue, e !== null && (l.updateQueue = null, yn(l, e)));
        break;
      case 30:
        break;
      case 21:
        break;
      default:
        Il(t, l), Pl(l);
    }
  }
  function Pl(l) {
    var t = l.flags;
    if (t & 2) {
      try {
        for (var a, e = l.return; e !== null; ) {
          if (wo(e)) {
            a = e;
            break;
          }
          e = e.return;
        }
        if (a == null) throw Error(d(160));
        switch (a.tag) {
          case 27:
            var u = a.stateNode, n = zc(l);
            mn(l, n, u);
            break;
          case 5:
            var i = a.stateNode;
            a.flags & 32 && (Wa(i, ""), a.flags &= -33);
            var c = zc(l);
            mn(l, c, i);
            break;
          case 3:
          case 4:
            var f = a.stateNode.containerInfo, m = zc(l);
            Tc(
              l,
              m,
              f
            );
            break;
          default:
            throw Error(d(161));
        }
      } catch (g) {
        rl(l, l.return, g);
      }
      l.flags &= -3;
    }
    t & 4096 && (l.flags &= -4097);
  }
  function ad(l) {
    if (l.subtreeFlags & 1024)
      for (l = l.child; l !== null; ) {
        var t = l;
        ad(t), t.tag === 5 && t.flags & 1024 && t.stateNode.reset(), l = l.sibling;
      }
  }
  function wt(l, t) {
    if (t.subtreeFlags & 8772)
      for (t = t.child; t !== null; )
        ko(l, t.alternate, t), t = t.sibling;
  }
  function Xa(l) {
    for (l = l.child; l !== null; ) {
      var t = l;
      switch (t.tag) {
        case 0:
        case 11:
        case 14:
        case 15:
          oa(4, t, t.return), Xa(t);
          break;
        case 1:
          Nt(t, t.return);
          var a = t.stateNode;
          typeof a.componentWillUnmount == "function" && Ko(
            t,
            t.return,
            a
          ), Xa(t);
          break;
        case 27:
          ru(t.stateNode);
        case 26:
        case 5:
          Nt(t, t.return), Xa(t);
          break;
        case 22:
          t.memoizedState === null && Xa(t);
          break;
        case 30:
          Xa(t);
          break;
        default:
          Xa(t);
      }
      l = l.sibling;
    }
  }
  function Wt(l, t, a) {
    for (a = a && (t.subtreeFlags & 8772) !== 0, t = t.child; t !== null; ) {
      var e = t.alternate, u = l, n = t, i = n.flags;
      switch (n.tag) {
        case 0:
        case 11:
        case 15:
          Wt(
            u,
            n,
            a
          ), au(4, n);
          break;
        case 1:
          if (Wt(
            u,
            n,
            a
          ), e = n, u = e.stateNode, typeof u.componentDidMount == "function")
            try {
              u.componentDidMount();
            } catch (m) {
              rl(e, e.return, m);
            }
          if (e = n, u = e.updateQueue, u !== null) {
            var c = e.stateNode;
            try {
              var f = u.shared.hiddenCallbacks;
              if (f !== null)
                for (u.shared.hiddenCallbacks = null, u = 0; u < f.length; u++)
                  Hs(f[u], c);
            } catch (m) {
              rl(e, e.return, m);
            }
          }
          a && i & 64 && Lo(n), eu(n, n.return);
          break;
        case 27:
          Wo(n);
        case 26:
        case 5:
          Wt(
            u,
            n,
            a
          ), a && e === null && i & 4 && Jo(n), eu(n, n.return);
          break;
        case 12:
          Wt(
            u,
            n,
            a
          );
          break;
        case 31:
          Wt(
            u,
            n,
            a
          ), a && i & 4 && Po(u, n);
          break;
        case 13:
          Wt(
            u,
            n,
            a
          ), a && i & 4 && ld(u, n);
          break;
        case 22:
          n.memoizedState === null && Wt(
            u,
            n,
            a
          ), eu(n, n.return);
          break;
        case 30:
          break;
        default:
          Wt(
            u,
            n,
            a
          );
      }
      t = t.sibling;
    }
  }
  function Ac(l, t) {
    var a = null;
    l !== null && l.memoizedState !== null && l.memoizedState.cachePool !== null && (a = l.memoizedState.cachePool.pool), l = null, t.memoizedState !== null && t.memoizedState.cachePool !== null && (l = t.memoizedState.cachePool.pool), l !== a && (l != null && l.refCount++, a != null && Ve(a));
  }
  function _c(l, t) {
    l = null, t.alternate !== null && (l = t.alternate.memoizedState.cache), t = t.memoizedState.cache, t !== l && (t.refCount++, l != null && Ve(l));
  }
  function Ot(l, t, a, e) {
    if (t.subtreeFlags & 10256)
      for (t = t.child; t !== null; )
        ed(
          l,
          t,
          a,
          e
        ), t = t.sibling;
  }
  function ed(l, t, a, e) {
    var u = t.flags;
    switch (t.tag) {
      case 0:
      case 11:
      case 15:
        Ot(
          l,
          t,
          a,
          e
        ), u & 2048 && au(9, t);
        break;
      case 1:
        Ot(
          l,
          t,
          a,
          e
        );
        break;
      case 3:
        Ot(
          l,
          t,
          a,
          e
        ), u & 2048 && (l = null, t.alternate !== null && (l = t.alternate.memoizedState.cache), t = t.memoizedState.cache, t !== l && (t.refCount++, l != null && Ve(l)));
        break;
      case 12:
        if (u & 2048) {
          Ot(
            l,
            t,
            a,
            e
          ), l = t.stateNode;
          try {
            var n = t.memoizedProps, i = n.id, c = n.onPostCommit;
            typeof c == "function" && c(
              i,
              t.alternate === null ? "mount" : "update",
              l.passiveEffectDuration,
              -0
            );
          } catch (f) {
            rl(t, t.return, f);
          }
        } else
          Ot(
            l,
            t,
            a,
            e
          );
        break;
      case 31:
        Ot(
          l,
          t,
          a,
          e
        );
        break;
      case 13:
        Ot(
          l,
          t,
          a,
          e
        );
        break;
      case 23:
        break;
      case 22:
        n = t.stateNode, i = t.alternate, t.memoizedState !== null ? n._visibility & 2 ? Ot(
          l,
          t,
          a,
          e
        ) : uu(l, t) : n._visibility & 2 ? Ot(
          l,
          t,
          a,
          e
        ) : (n._visibility |= 2, me(
          l,
          t,
          a,
          e,
          (t.subtreeFlags & 10256) !== 0 || !1
        )), u & 2048 && Ac(i, t);
        break;
      case 24:
        Ot(
          l,
          t,
          a,
          e
        ), u & 2048 && _c(t.alternate, t);
        break;
      default:
        Ot(
          l,
          t,
          a,
          e
        );
    }
  }
  function me(l, t, a, e, u) {
    for (u = u && ((t.subtreeFlags & 10256) !== 0 || !1), t = t.child; t !== null; ) {
      var n = l, i = t, c = a, f = e, m = i.flags;
      switch (i.tag) {
        case 0:
        case 11:
        case 15:
          me(
            n,
            i,
            c,
            f,
            u
          ), au(8, i);
          break;
        case 23:
          break;
        case 22:
          var g = i.stateNode;
          i.memoizedState !== null ? g._visibility & 2 ? me(
            n,
            i,
            c,
            f,
            u
          ) : uu(
            n,
            i
          ) : (g._visibility |= 2, me(
            n,
            i,
            c,
            f,
            u
          )), u && m & 2048 && Ac(
            i.alternate,
            i
          );
          break;
        case 24:
          me(
            n,
            i,
            c,
            f,
            u
          ), u && m & 2048 && _c(i.alternate, i);
          break;
        default:
          me(
            n,
            i,
            c,
            f,
            u
          );
      }
      t = t.sibling;
    }
  }
  function uu(l, t) {
    if (t.subtreeFlags & 10256)
      for (t = t.child; t !== null; ) {
        var a = l, e = t, u = e.flags;
        switch (e.tag) {
          case 22:
            uu(a, e), u & 2048 && Ac(
              e.alternate,
              e
            );
            break;
          case 24:
            uu(a, e), u & 2048 && _c(e.alternate, e);
            break;
          default:
            uu(a, e);
        }
        t = t.sibling;
      }
  }
  var nu = 8192;
  function ye(l, t, a) {
    if (l.subtreeFlags & nu)
      for (l = l.child; l !== null; )
        ud(
          l,
          t,
          a
        ), l = l.sibling;
  }
  function ud(l, t, a) {
    switch (l.tag) {
      case 26:
        ye(
          l,
          t,
          a
        ), l.flags & nu && l.memoizedState !== null && Lh(
          a,
          xt,
          l.memoizedState,
          l.memoizedProps
        );
        break;
      case 5:
        ye(
          l,
          t,
          a
        );
        break;
      case 3:
      case 4:
        var e = xt;
        xt = Dn(l.stateNode.containerInfo), ye(
          l,
          t,
          a
        ), xt = e;
        break;
      case 22:
        l.memoizedState === null && (e = l.alternate, e !== null && e.memoizedState !== null ? (e = nu, nu = 16777216, ye(
          l,
          t,
          a
        ), nu = e) : ye(
          l,
          t,
          a
        ));
        break;
      default:
        ye(
          l,
          t,
          a
        );
    }
  }
  function nd(l) {
    var t = l.alternate;
    if (t !== null && (l = t.child, l !== null)) {
      t.child = null;
      do
        t = l.sibling, l.sibling = null, l = t;
      while (l !== null);
    }
  }
  function iu(l) {
    var t = l.deletions;
    if ((l.flags & 16) !== 0) {
      if (t !== null)
        for (var a = 0; a < t.length; a++) {
          var e = t[a];
          Bl = e, cd(
            e,
            l
          );
        }
      nd(l);
    }
    if (l.subtreeFlags & 10256)
      for (l = l.child; l !== null; )
        id(l), l = l.sibling;
  }
  function id(l) {
    switch (l.tag) {
      case 0:
      case 11:
      case 15:
        iu(l), l.flags & 2048 && oa(9, l, l.return);
        break;
      case 3:
        iu(l);
        break;
      case 12:
        iu(l);
        break;
      case 22:
        var t = l.stateNode;
        l.memoizedState !== null && t._visibility & 2 && (l.return === null || l.return.tag !== 13) ? (t._visibility &= -3, vn(l)) : iu(l);
        break;
      default:
        iu(l);
    }
  }
  function vn(l) {
    var t = l.deletions;
    if ((l.flags & 16) !== 0) {
      if (t !== null)
        for (var a = 0; a < t.length; a++) {
          var e = t[a];
          Bl = e, cd(
            e,
            l
          );
        }
      nd(l);
    }
    for (l = l.child; l !== null; ) {
      switch (t = l, t.tag) {
        case 0:
        case 11:
        case 15:
          oa(8, t, t.return), vn(t);
          break;
        case 22:
          a = t.stateNode, a._visibility & 2 && (a._visibility &= -3, vn(t));
          break;
        default:
          vn(t);
      }
      l = l.sibling;
    }
  }
  function cd(l, t) {
    for (; Bl !== null; ) {
      var a = Bl;
      switch (a.tag) {
        case 0:
        case 11:
        case 15:
          oa(8, a, t);
          break;
        case 23:
        case 22:
          if (a.memoizedState !== null && a.memoizedState.cachePool !== null) {
            var e = a.memoizedState.cachePool.pool;
            e != null && e.refCount++;
          }
          break;
        case 24:
          Ve(a.memoizedState.cache);
      }
      if (e = a.child, e !== null) e.return = a, Bl = e;
      else
        l: for (a = l; Bl !== null; ) {
          e = Bl;
          var u = e.sibling, n = e.return;
          if (Fo(e), e === a) {
            Bl = null;
            break l;
          }
          if (u !== null) {
            u.return = n, Bl = u;
            break l;
          }
          Bl = n;
        }
    }
  }
  var nh = {
    getCacheForType: function(l) {
      var t = Vl(Dl), a = t.data.get(l);
      return a === void 0 && (a = l(), t.data.set(l, a)), a;
    },
    cacheSignal: function() {
      return Vl(Dl).controller.signal;
    }
  }, ih = typeof WeakMap == "function" ? WeakMap : Map, sl = 0, vl = null, P = null, al = 0, dl = 0, dt = null, da = !1, ve = !1, xc = !1, $t = 0, xl = 0, ra = 0, Qa = 0, Oc = 0, rt = 0, ge = 0, cu = null, lt = null, Mc = !1, gn = 0, fd = 0, Sn = 1 / 0, bn = null, ha = null, Rl = 0, ma = null, Se = null, kt = 0, Dc = 0, Uc = null, sd = null, fu = 0, Nc = null;
  function ht() {
    return (sl & 2) !== 0 && al !== 0 ? al & -al : S.T !== null ? Bc() : Af();
  }
  function od() {
    if (rt === 0)
      if ((al & 536870912) === 0 || nl) {
        var l = xu;
        xu <<= 1, (xu & 3932160) === 0 && (xu = 262144), rt = l;
      } else rt = 536870912;
    return l = st.current, l !== null && (l.flags |= 32), rt;
  }
  function tt(l, t, a) {
    (l === vl && (dl === 2 || dl === 9) || l.cancelPendingCommit !== null) && (be(l, 0), ya(
      l,
      al,
      rt,
      !1
    )), De(l, a), ((sl & 2) === 0 || l !== vl) && (l === vl && ((sl & 2) === 0 && (Qa |= a), xl === 4 && ya(
      l,
      al,
      rt,
      !1
    )), Ht(l));
  }
  function dd(l, t, a) {
    if ((sl & 6) !== 0) throw Error(d(327));
    var e = !a && (t & 127) === 0 && (t & l.expiredLanes) === 0 || Me(l, t), u = e ? sh(l, t) : Cc(l, t, !0), n = e;
    do {
      if (u === 0) {
        ve && !e && ya(l, t, 0, !1);
        break;
      } else {
        if (a = l.current.alternate, n && !ch(a)) {
          u = Cc(l, t, !1), n = !1;
          continue;
        }
        if (u === 2) {
          if (n = t, l.errorRecoveryDisabledLanes & n)
            var i = 0;
          else
            i = l.pendingLanes & -536870913, i = i !== 0 ? i : i & 536870912 ? 536870912 : 0;
          if (i !== 0) {
            t = i;
            l: {
              var c = l;
              u = cu;
              var f = c.current.memoizedState.isDehydrated;
              if (f && (be(c, i).flags |= 256), i = Cc(
                c,
                i,
                !1
              ), i !== 2) {
                if (xc && !f) {
                  c.errorRecoveryDisabledLanes |= n, Qa |= n, u = 4;
                  break l;
                }
                n = lt, lt = u, n !== null && (lt === null ? lt = n : lt.push.apply(
                  lt,
                  n
                ));
              }
              u = i;
            }
            if (n = !1, u !== 2) continue;
          }
        }
        if (u === 1) {
          be(l, 0), ya(l, t, 0, !0);
          break;
        }
        l: {
          switch (e = l, n = u, n) {
            case 0:
            case 1:
              throw Error(d(345));
            case 4:
              if ((t & 4194048) !== t) break;
            case 6:
              ya(
                e,
                t,
                rt,
                !da
              );
              break l;
            case 2:
              lt = null;
              break;
            case 3:
            case 5:
              break;
            default:
              throw Error(d(329));
          }
          if ((t & 62914560) === t && (u = gn + 300 - ut(), 10 < u)) {
            if (ya(
              e,
              t,
              rt,
              !da
            ), Mu(e, 0, !0) !== 0) break l;
            kt = t, e.timeoutHandle = Zd(
              rd.bind(
                null,
                e,
                a,
                lt,
                bn,
                Mc,
                t,
                rt,
                Qa,
                ge,
                da,
                n,
                "Throttled",
                -0,
                0
              ),
              u
            );
            break l;
          }
          rd(
            e,
            a,
            lt,
            bn,
            Mc,
            t,
            rt,
            Qa,
            ge,
            da,
            n,
            null,
            -0,
            0
          );
        }
      }
      break;
    } while (!0);
    Ht(l);
  }
  function rd(l, t, a, e, u, n, i, c, f, m, g, E, y, v) {
    if (l.timeoutHandle = -1, E = t.subtreeFlags, E & 8192 || (E & 16785408) === 16785408) {
      E = {
        stylesheets: null,
        count: 0,
        imgCount: 0,
        imgBytes: 0,
        suspenseyImages: [],
        waitingForImages: !0,
        waitingForViewTransition: !1,
        unsuspend: qt
      }, ud(
        t,
        n,
        E
      );
      var N = (n & 62914560) === n ? gn - ut() : (n & 4194048) === n ? fd - ut() : 0;
      if (N = Kh(
        E,
        N
      ), N !== null) {
        kt = n, l.cancelPendingCommit = N(
          pd.bind(
            null,
            l,
            t,
            n,
            a,
            e,
            u,
            i,
            c,
            f,
            g,
            E,
            null,
            y,
            v
          )
        ), ya(l, n, i, !m);
        return;
      }
    }
    pd(
      l,
      t,
      n,
      a,
      e,
      u,
      i,
      c,
      f
    );
  }
  function ch(l) {
    for (var t = l; ; ) {
      var a = t.tag;
      if ((a === 0 || a === 11 || a === 15) && t.flags & 16384 && (a = t.updateQueue, a !== null && (a = a.stores, a !== null)))
        for (var e = 0; e < a.length; e++) {
          var u = a[e], n = u.getSnapshot;
          u = u.value;
          try {
            if (!ct(n(), u)) return !1;
          } catch {
            return !1;
          }
        }
      if (a = t.child, t.subtreeFlags & 16384 && a !== null)
        a.return = t, t = a;
      else {
        if (t === l) break;
        for (; t.sibling === null; ) {
          if (t.return === null || t.return === l) return !0;
          t = t.return;
        }
        t.sibling.return = t.return, t = t.sibling;
      }
    }
    return !0;
  }
  function ya(l, t, a, e) {
    t &= ~Oc, t &= ~Qa, l.suspendedLanes |= t, l.pingedLanes &= ~t, e && (l.warmLanes |= t), e = l.expirationTimes;
    for (var u = t; 0 < u; ) {
      var n = 31 - it(u), i = 1 << n;
      e[n] = -1, u &= ~i;
    }
    a !== 0 && zf(l, a, t);
  }
  function pn() {
    return (sl & 6) === 0 ? (su(0), !1) : !0;
  }
  function Hc() {
    if (P !== null) {
      if (dl === 0)
        var l = P.return;
      else
        l = P, Gt = Ha = null, Wi(l), se = null, Ke = 0, l = P;
      for (; l !== null; )
        Vo(l.alternate, l), l = l.return;
      P = null;
    }
  }
  function be(l, t) {
    var a = l.timeoutHandle;
    a !== -1 && (l.timeoutHandle = -1, Oh(a)), a = l.cancelPendingCommit, a !== null && (l.cancelPendingCommit = null, a()), kt = 0, Hc(), vl = l, P = a = Bt(l.current, null), al = t, dl = 0, dt = null, da = !1, ve = Me(l, t), xc = !1, ge = rt = Oc = Qa = ra = xl = 0, lt = cu = null, Mc = !1, (t & 8) !== 0 && (t |= t & 32);
    var e = l.entangledLanes;
    if (e !== 0)
      for (l = l.entanglements, e &= t; 0 < e; ) {
        var u = 31 - it(e), n = 1 << u;
        t |= l[u], e &= ~n;
      }
    return $t = t, Xu(), a;
  }
  function hd(l, t) {
    K = null, S.H = Pe, t === fe || t === Wu ? (t = Ms(), dl = 3) : t === ji ? (t = Ms(), dl = 4) : dl = t === oc ? 8 : t !== null && typeof t == "object" && typeof t.then == "function" ? 6 : 1, dt = t, P === null && (xl = 1, sn(
      l,
      gt(t, l.current)
    ));
  }
  function md() {
    var l = st.current;
    return l === null ? !0 : (al & 4194048) === al ? zt === null : (al & 62914560) === al || (al & 536870912) !== 0 ? l === zt : !1;
  }
  function yd() {
    var l = S.H;
    return S.H = Pe, l === null ? Pe : l;
  }
  function vd() {
    var l = S.A;
    return S.A = nh, l;
  }
  function zn() {
    xl = 4, da || (al & 4194048) !== al && st.current !== null || (ve = !0), (ra & 134217727) === 0 && (Qa & 134217727) === 0 || vl === null || ya(
      vl,
      al,
      rt,
      !1
    );
  }
  function Cc(l, t, a) {
    var e = sl;
    sl |= 2;
    var u = yd(), n = vd();
    (vl !== l || al !== t) && (bn = null, be(l, t)), t = !1;
    var i = xl;
    l: do
      try {
        if (dl !== 0 && P !== null) {
          var c = P, f = dt;
          switch (dl) {
            case 8:
              Hc(), i = 6;
              break l;
            case 3:
            case 2:
            case 9:
            case 6:
              st.current === null && (t = !0);
              var m = dl;
              if (dl = 0, dt = null, pe(l, c, f, m), a && ve) {
                i = 0;
                break l;
              }
              break;
            default:
              m = dl, dl = 0, dt = null, pe(l, c, f, m);
          }
        }
        fh(), i = xl;
        break;
      } catch (g) {
        hd(l, g);
      }
    while (!0);
    return t && l.shellSuspendCounter++, Gt = Ha = null, sl = e, S.H = u, S.A = n, P === null && (vl = null, al = 0, Xu()), i;
  }
  function fh() {
    for (; P !== null; ) gd(P);
  }
  function sh(l, t) {
    var a = sl;
    sl |= 2;
    var e = yd(), u = vd();
    vl !== l || al !== t ? (bn = null, Sn = ut() + 500, be(l, t)) : ve = Me(
      l,
      t
    );
    l: do
      try {
        if (dl !== 0 && P !== null) {
          t = P;
          var n = dt;
          t: switch (dl) {
            case 1:
              dl = 0, dt = null, pe(l, t, n, 1);
              break;
            case 2:
            case 9:
              if (xs(n)) {
                dl = 0, dt = null, Sd(t);
                break;
              }
              t = function() {
                dl !== 2 && dl !== 9 || vl !== l || (dl = 7), Ht(l);
              }, n.then(t, t);
              break l;
            case 3:
              dl = 7;
              break l;
            case 4:
              dl = 5;
              break l;
            case 7:
              xs(n) ? (dl = 0, dt = null, Sd(t)) : (dl = 0, dt = null, pe(l, t, n, 7));
              break;
            case 5:
              var i = null;
              switch (P.tag) {
                case 26:
                  i = P.memoizedState;
                case 5:
                case 27:
                  var c = P;
                  if (i ? er(i) : c.stateNode.complete) {
                    dl = 0, dt = null;
                    var f = c.sibling;
                    if (f !== null) P = f;
                    else {
                      var m = c.return;
                      m !== null ? (P = m, Tn(m)) : P = null;
                    }
                    break t;
                  }
              }
              dl = 0, dt = null, pe(l, t, n, 5);
              break;
            case 6:
              dl = 0, dt = null, pe(l, t, n, 6);
              break;
            case 8:
              Hc(), xl = 6;
              break l;
            default:
              throw Error(d(462));
          }
        }
        oh();
        break;
      } catch (g) {
        hd(l, g);
      }
    while (!0);
    return Gt = Ha = null, S.H = e, S.A = u, sl = a, P !== null ? 0 : (vl = null, al = 0, Xu(), xl);
  }
  function oh() {
    for (; P !== null && !Cr(); )
      gd(P);
  }
  function gd(l) {
    var t = Qo(l.alternate, l, $t);
    l.memoizedProps = l.pendingProps, t === null ? Tn(l) : P = t;
  }
  function Sd(l) {
    var t = l, a = t.alternate;
    switch (t.tag) {
      case 15:
      case 0:
        t = qo(
          a,
          t,
          t.pendingProps,
          t.type,
          void 0,
          al
        );
        break;
      case 11:
        t = qo(
          a,
          t,
          t.pendingProps,
          t.type.render,
          t.ref,
          al
        );
        break;
      case 5:
        Wi(t);
      default:
        Vo(a, t), t = P = ys(t, $t), t = Qo(a, t, $t);
    }
    l.memoizedProps = l.pendingProps, t === null ? Tn(l) : P = t;
  }
  function pe(l, t, a, e) {
    Gt = Ha = null, Wi(t), se = null, Ke = 0;
    var u = t.return;
    try {
      if (I0(
        l,
        u,
        t,
        a,
        al
      )) {
        xl = 1, sn(
          l,
          gt(a, l.current)
        ), P = null;
        return;
      }
    } catch (n) {
      if (u !== null) throw P = u, n;
      xl = 1, sn(
        l,
        gt(a, l.current)
      ), P = null;
      return;
    }
    t.flags & 32768 ? (nl || e === 1 ? l = !0 : ve || (al & 536870912) !== 0 ? l = !1 : (da = l = !0, (e === 2 || e === 9 || e === 3 || e === 6) && (e = st.current, e !== null && e.tag === 13 && (e.flags |= 16384))), bd(t, l)) : Tn(t);
  }
  function Tn(l) {
    var t = l;
    do {
      if ((t.flags & 32768) !== 0) {
        bd(
          t,
          da
        );
        return;
      }
      l = t.return;
      var a = th(
        t.alternate,
        t,
        $t
      );
      if (a !== null) {
        P = a;
        return;
      }
      if (t = t.sibling, t !== null) {
        P = t;
        return;
      }
      P = t = l;
    } while (t !== null);
    xl === 0 && (xl = 5);
  }
  function bd(l, t) {
    do {
      var a = ah(l.alternate, l);
      if (a !== null) {
        a.flags &= 32767, P = a;
        return;
      }
      if (a = l.return, a !== null && (a.flags |= 32768, a.subtreeFlags = 0, a.deletions = null), !t && (l = l.sibling, l !== null)) {
        P = l;
        return;
      }
      P = l = a;
    } while (l !== null);
    xl = 6, P = null;
  }
  function pd(l, t, a, e, u, n, i, c, f) {
    l.cancelPendingCommit = null;
    do
      En();
    while (Rl !== 0);
    if ((sl & 6) !== 0) throw Error(d(327));
    if (t !== null) {
      if (t === l.current) throw Error(d(177));
      if (n = t.lanes | t.childLanes, n |= zi, Vr(
        l,
        a,
        n,
        i,
        c,
        f
      ), l === vl && (P = vl = null, al = 0), Se = t, ma = l, kt = a, Dc = n, Uc = u, sd = e, (t.subtreeFlags & 10256) !== 0 || (t.flags & 10256) !== 0 ? (l.callbackNode = null, l.callbackPriority = 0, mh(Au, function() {
        return _d(), null;
      })) : (l.callbackNode = null, l.callbackPriority = 0), e = (t.flags & 13878) !== 0, (t.subtreeFlags & 13878) !== 0 || e) {
        e = S.T, S.T = null, u = b.p, b.p = 2, i = sl, sl |= 4;
        try {
          eh(l, t, a);
        } finally {
          sl = i, b.p = u, S.T = e;
        }
      }
      Rl = 1, zd(), Td(), Ed();
    }
  }
  function zd() {
    if (Rl === 1) {
      Rl = 0;
      var l = ma, t = Se, a = (t.flags & 13878) !== 0;
      if ((t.subtreeFlags & 13878) !== 0 || a) {
        a = S.T, S.T = null;
        var e = b.p;
        b.p = 2;
        var u = sl;
        sl |= 4;
        try {
          td(t, l);
          var n = Kc, i = is(l.containerInfo), c = n.focusedElem, f = n.selectionRange;
          if (i !== c && c && c.ownerDocument && ns(
            c.ownerDocument.documentElement,
            c
          )) {
            if (f !== null && vi(c)) {
              var m = f.start, g = f.end;
              if (g === void 0 && (g = m), "selectionStart" in c)
                c.selectionStart = m, c.selectionEnd = Math.min(
                  g,
                  c.value.length
                );
              else {
                var E = c.ownerDocument || document, y = E && E.defaultView || window;
                if (y.getSelection) {
                  var v = y.getSelection(), N = c.textContent.length, j = Math.min(f.start, N), yl = f.end === void 0 ? j : Math.min(f.end, N);
                  !v.extend && j > yl && (i = yl, yl = j, j = i);
                  var r = us(
                    c,
                    j
                  ), s = us(
                    c,
                    yl
                  );
                  if (r && s && (v.rangeCount !== 1 || v.anchorNode !== r.node || v.anchorOffset !== r.offset || v.focusNode !== s.node || v.focusOffset !== s.offset)) {
                    var h = E.createRange();
                    h.setStart(r.node, r.offset), v.removeAllRanges(), j > yl ? (v.addRange(h), v.extend(s.node, s.offset)) : (h.setEnd(s.node, s.offset), v.addRange(h));
                  }
                }
              }
            }
            for (E = [], v = c; v = v.parentNode; )
              v.nodeType === 1 && E.push({
                element: v,
                left: v.scrollLeft,
                top: v.scrollTop
              });
            for (typeof c.focus == "function" && c.focus(), c = 0; c < E.length; c++) {
              var p = E[c];
              p.element.scrollLeft = p.left, p.element.scrollTop = p.top;
            }
          }
          qn = !!Lc, Kc = Lc = null;
        } finally {
          sl = u, b.p = e, S.T = a;
        }
      }
      l.current = t, Rl = 2;
    }
  }
  function Td() {
    if (Rl === 2) {
      Rl = 0;
      var l = ma, t = Se, a = (t.flags & 8772) !== 0;
      if ((t.subtreeFlags & 8772) !== 0 || a) {
        a = S.T, S.T = null;
        var e = b.p;
        b.p = 2;
        var u = sl;
        sl |= 4;
        try {
          ko(l, t.alternate, t);
        } finally {
          sl = u, b.p = e, S.T = a;
        }
      }
      Rl = 3;
    }
  }
  function Ed() {
    if (Rl === 4 || Rl === 3) {
      Rl = 0, Rr();
      var l = ma, t = Se, a = kt, e = sd;
      (t.subtreeFlags & 10256) !== 0 || (t.flags & 10256) !== 0 ? Rl = 5 : (Rl = 0, Se = ma = null, Ad(l, l.pendingLanes));
      var u = l.pendingLanes;
      if (u === 0 && (ha = null), Fn(a), t = t.stateNode, nt && typeof nt.onCommitFiberRoot == "function")
        try {
          nt.onCommitFiberRoot(
            Oe,
            t,
            void 0,
            (t.current.flags & 128) === 128
          );
        } catch {
        }
      if (e !== null) {
        t = S.T, u = b.p, b.p = 2, S.T = null;
        try {
          for (var n = l.onRecoverableError, i = 0; i < e.length; i++) {
            var c = e[i];
            n(c.value, {
              componentStack: c.stack
            });
          }
        } finally {
          S.T = t, b.p = u;
        }
      }
      (kt & 3) !== 0 && En(), Ht(l), u = l.pendingLanes, (a & 261930) !== 0 && (u & 42) !== 0 ? l === Nc ? fu++ : (fu = 0, Nc = l) : fu = 0, su(0);
    }
  }
  function Ad(l, t) {
    (l.pooledCacheLanes &= t) === 0 && (t = l.pooledCache, t != null && (l.pooledCache = null, Ve(t)));
  }
  function En() {
    return zd(), Td(), Ed(), _d();
  }
  function _d() {
    if (Rl !== 5) return !1;
    var l = ma, t = Dc;
    Dc = 0;
    var a = Fn(kt), e = S.T, u = b.p;
    try {
      b.p = 32 > a ? 32 : a, S.T = null, a = Uc, Uc = null;
      var n = ma, i = kt;
      if (Rl = 0, Se = ma = null, kt = 0, (sl & 6) !== 0) throw Error(d(331));
      var c = sl;
      if (sl |= 4, id(n.current), ed(
        n,
        n.current,
        i,
        a
      ), sl = c, su(0, !1), nt && typeof nt.onPostCommitFiberRoot == "function")
        try {
          nt.onPostCommitFiberRoot(Oe, n);
        } catch {
        }
      return !0;
    } finally {
      b.p = u, S.T = e, Ad(l, t);
    }
  }
  function xd(l, t, a) {
    t = gt(a, t), t = sc(l.stateNode, t, 2), l = ca(l, t, 2), l !== null && (De(l, 2), Ht(l));
  }
  function rl(l, t, a) {
    if (l.tag === 3)
      xd(l, l, a);
    else
      for (; t !== null; ) {
        if (t.tag === 3) {
          xd(
            t,
            l,
            a
          );
          break;
        } else if (t.tag === 1) {
          var e = t.stateNode;
          if (typeof t.type.getDerivedStateFromError == "function" || typeof e.componentDidCatch == "function" && (ha === null || !ha.has(e))) {
            l = gt(a, l), a = Oo(2), e = ca(t, a, 2), e !== null && (Mo(
              a,
              e,
              t,
              l
            ), De(e, 2), Ht(e));
            break;
          }
        }
        t = t.return;
      }
  }
  function Rc(l, t, a) {
    var e = l.pingCache;
    if (e === null) {
      e = l.pingCache = new ih();
      var u = /* @__PURE__ */ new Set();
      e.set(t, u);
    } else
      u = e.get(t), u === void 0 && (u = /* @__PURE__ */ new Set(), e.set(t, u));
    u.has(a) || (xc = !0, u.add(a), l = dh.bind(null, l, t, a), t.then(l, l));
  }
  function dh(l, t, a) {
    var e = l.pingCache;
    e !== null && e.delete(t), l.pingedLanes |= l.suspendedLanes & a, l.warmLanes &= ~a, vl === l && (al & a) === a && (xl === 4 || xl === 3 && (al & 62914560) === al && 300 > ut() - gn ? (sl & 2) === 0 && be(l, 0) : Oc |= a, ge === al && (ge = 0)), Ht(l);
  }
  function Od(l, t) {
    t === 0 && (t = pf()), l = Da(l, t), l !== null && (De(l, t), Ht(l));
  }
  function rh(l) {
    var t = l.memoizedState, a = 0;
    t !== null && (a = t.retryLane), Od(l, a);
  }
  function hh(l, t) {
    var a = 0;
    switch (l.tag) {
      case 31:
      case 13:
        var e = l.stateNode, u = l.memoizedState;
        u !== null && (a = u.retryLane);
        break;
      case 19:
        e = l.stateNode;
        break;
      case 22:
        e = l.stateNode._retryCache;
        break;
      default:
        throw Error(d(314));
    }
    e !== null && e.delete(t), Od(l, a);
  }
  function mh(l, t) {
    return wn(l, t);
  }
  var An = null, ze = null, qc = !1, _n = !1, jc = !1, va = 0;
  function Ht(l) {
    l !== ze && l.next === null && (ze === null ? An = ze = l : ze = ze.next = l), _n = !0, qc || (qc = !0, vh());
  }
  function su(l, t) {
    if (!jc && _n) {
      jc = !0;
      do
        for (var a = !1, e = An; e !== null; ) {
          if (l !== 0) {
            var u = e.pendingLanes;
            if (u === 0) var n = 0;
            else {
              var i = e.suspendedLanes, c = e.pingedLanes;
              n = (1 << 31 - it(42 | l) + 1) - 1, n &= u & ~(i & ~c), n = n & 201326741 ? n & 201326741 | 1 : n ? n | 2 : 0;
            }
            n !== 0 && (a = !0, Nd(e, n));
          } else
            n = al, n = Mu(
              e,
              e === vl ? n : 0,
              e.cancelPendingCommit !== null || e.timeoutHandle !== -1
            ), (n & 3) === 0 || Me(e, n) || (a = !0, Nd(e, n));
          e = e.next;
        }
      while (a);
      jc = !1;
    }
  }
  function yh() {
    Md();
  }
  function Md() {
    _n = qc = !1;
    var l = 0;
    va !== 0 && xh() && (l = va);
    for (var t = ut(), a = null, e = An; e !== null; ) {
      var u = e.next, n = Dd(e, t);
      n === 0 ? (e.next = null, a === null ? An = u : a.next = u, u === null && (ze = a)) : (a = e, (l !== 0 || (n & 3) !== 0) && (_n = !0)), e = u;
    }
    Rl !== 0 && Rl !== 5 || su(l), va !== 0 && (va = 0);
  }
  function Dd(l, t) {
    for (var a = l.suspendedLanes, e = l.pingedLanes, u = l.expirationTimes, n = l.pendingLanes & -62914561; 0 < n; ) {
      var i = 31 - it(n), c = 1 << i, f = u[i];
      f === -1 ? ((c & a) === 0 || (c & e) !== 0) && (u[i] = Zr(c, t)) : f <= t && (l.expiredLanes |= c), n &= ~c;
    }
    if (t = vl, a = al, a = Mu(
      l,
      l === t ? a : 0,
      l.cancelPendingCommit !== null || l.timeoutHandle !== -1
    ), e = l.callbackNode, a === 0 || l === t && (dl === 2 || dl === 9) || l.cancelPendingCommit !== null)
      return e !== null && e !== null && Wn(e), l.callbackNode = null, l.callbackPriority = 0;
    if ((a & 3) === 0 || Me(l, a)) {
      if (t = a & -a, t === l.callbackPriority) return t;
      switch (e !== null && Wn(e), Fn(a)) {
        case 2:
        case 8:
          a = Sf;
          break;
        case 32:
          a = Au;
          break;
        case 268435456:
          a = bf;
          break;
        default:
          a = Au;
      }
      return e = Ud.bind(null, l), a = wn(a, e), l.callbackPriority = t, l.callbackNode = a, t;
    }
    return e !== null && e !== null && Wn(e), l.callbackPriority = 2, l.callbackNode = null, 2;
  }
  function Ud(l, t) {
    if (Rl !== 0 && Rl !== 5)
      return l.callbackNode = null, l.callbackPriority = 0, null;
    var a = l.callbackNode;
    if (En() && l.callbackNode !== a)
      return null;
    var e = al;
    return e = Mu(
      l,
      l === vl ? e : 0,
      l.cancelPendingCommit !== null || l.timeoutHandle !== -1
    ), e === 0 ? null : (dd(l, e, t), Dd(l, ut()), l.callbackNode != null && l.callbackNode === a ? Ud.bind(null, l) : null);
  }
  function Nd(l, t) {
    if (En()) return null;
    dd(l, t, !0);
  }
  function vh() {
    Mh(function() {
      (sl & 6) !== 0 ? wn(
        gf,
        yh
      ) : Md();
    });
  }
  function Bc() {
    if (va === 0) {
      var l = ie;
      l === 0 && (l = _u, _u <<= 1, (_u & 261888) === 0 && (_u = 256)), va = l;
    }
    return va;
  }
  function Hd(l) {
    return l == null || typeof l == "symbol" || typeof l == "boolean" ? null : typeof l == "function" ? l : Hu("" + l);
  }
  function Cd(l, t) {
    var a = t.ownerDocument.createElement("input");
    return a.name = t.name, a.value = t.value, l.id && a.setAttribute("form", l.id), t.parentNode.insertBefore(a, t), l = new FormData(l), a.parentNode.removeChild(a), l;
  }
  function gh(l, t, a, e, u) {
    if (t === "submit" && a && a.stateNode === u) {
      var n = Hd(
        (u[$l] || null).action
      ), i = e.submitter;
      i && (t = (t = i[$l] || null) ? Hd(t.formAction) : i.getAttribute("formAction"), t !== null && (n = t, i = null));
      var c = new ju(
        "action",
        "action",
        null,
        e,
        u
      );
      l.push({
        event: c,
        listeners: [
          {
            instance: null,
            listener: function() {
              if (e.defaultPrevented) {
                if (va !== 0) {
                  var f = i ? Cd(u, i) : new FormData(u);
                  ec(
                    a,
                    {
                      pending: !0,
                      data: f,
                      method: u.method,
                      action: n
                    },
                    null,
                    f
                  );
                }
              } else
                typeof n == "function" && (c.preventDefault(), f = i ? Cd(u, i) : new FormData(u), ec(
                  a,
                  {
                    pending: !0,
                    data: f,
                    method: u.method,
                    action: n
                  },
                  n,
                  f
                ));
            },
            currentTarget: u
          }
        ]
      });
    }
  }
  for (var Yc = 0; Yc < pi.length; Yc++) {
    var Gc = pi[Yc], Sh = Gc.toLowerCase(), bh = Gc[0].toUpperCase() + Gc.slice(1);
    _t(
      Sh,
      "on" + bh
    );
  }
  _t(ss, "onAnimationEnd"), _t(os, "onAnimationIteration"), _t(ds, "onAnimationStart"), _t("dblclick", "onDoubleClick"), _t("focusin", "onFocus"), _t("focusout", "onBlur"), _t(q0, "onTransitionRun"), _t(j0, "onTransitionStart"), _t(B0, "onTransitionCancel"), _t(rs, "onTransitionEnd"), Ja("onMouseEnter", ["mouseout", "mouseover"]), Ja("onMouseLeave", ["mouseout", "mouseover"]), Ja("onPointerEnter", ["pointerout", "pointerover"]), Ja("onPointerLeave", ["pointerout", "pointerover"]), _a(
    "onChange",
    "change click focusin focusout input keydown keyup selectionchange".split(" ")
  ), _a(
    "onSelect",
    "focusout contextmenu dragend focusin keydown keyup mousedown mouseup selectionchange".split(
      " "
    )
  ), _a("onBeforeInput", [
    "compositionend",
    "keypress",
    "textInput",
    "paste"
  ]), _a(
    "onCompositionEnd",
    "compositionend focusout keydown keypress keyup mousedown".split(" ")
  ), _a(
    "onCompositionStart",
    "compositionstart focusout keydown keypress keyup mousedown".split(" ")
  ), _a(
    "onCompositionUpdate",
    "compositionupdate focusout keydown keypress keyup mousedown".split(" ")
  );
  var ou = "abort canplay canplaythrough durationchange emptied encrypted ended error loadeddata loadedmetadata loadstart pause play playing progress ratechange resize seeked seeking stalled suspend timeupdate volumechange waiting".split(
    " "
  ), ph = new Set(
    "beforetoggle cancel close invalid load scroll scrollend toggle".split(" ").concat(ou)
  );
  function Rd(l, t) {
    t = (t & 4) !== 0;
    for (var a = 0; a < l.length; a++) {
      var e = l[a], u = e.event;
      e = e.listeners;
      l: {
        var n = void 0;
        if (t)
          for (var i = e.length - 1; 0 <= i; i--) {
            var c = e[i], f = c.instance, m = c.currentTarget;
            if (c = c.listener, f !== n && u.isPropagationStopped())
              break l;
            n = c, u.currentTarget = m;
            try {
              n(u);
            } catch (g) {
              Gu(g);
            }
            u.currentTarget = null, n = f;
          }
        else
          for (i = 0; i < e.length; i++) {
            if (c = e[i], f = c.instance, m = c.currentTarget, c = c.listener, f !== n && u.isPropagationStopped())
              break l;
            n = c, u.currentTarget = m;
            try {
              n(u);
            } catch (g) {
              Gu(g);
            }
            u.currentTarget = null, n = f;
          }
      }
    }
  }
  function ll(l, t) {
    var a = t[In];
    a === void 0 && (a = t[In] = /* @__PURE__ */ new Set());
    var e = l + "__bubble";
    a.has(e) || (qd(t, l, 2, !1), a.add(e));
  }
  function Xc(l, t, a) {
    var e = 0;
    t && (e |= 4), qd(
      a,
      l,
      e,
      t
    );
  }
  var xn = "_reactListening" + Math.random().toString(36).slice(2);
  function Qc(l) {
    if (!l[xn]) {
      l[xn] = !0, Of.forEach(function(a) {
        a !== "selectionchange" && (ph.has(a) || Xc(a, !1, l), Xc(a, !0, l));
      });
      var t = l.nodeType === 9 ? l : l.ownerDocument;
      t === null || t[xn] || (t[xn] = !0, Xc("selectionchange", !1, t));
    }
  }
  function qd(l, t, a, e) {
    switch (or(t)) {
      case 2:
        var u = Wh;
        break;
      case 8:
        u = $h;
        break;
      default:
        u = af;
    }
    a = u.bind(
      null,
      t,
      a,
      l
    ), u = void 0, !ci || t !== "touchstart" && t !== "touchmove" && t !== "wheel" || (u = !0), e ? u !== void 0 ? l.addEventListener(t, a, {
      capture: !0,
      passive: u
    }) : l.addEventListener(t, a, !0) : u !== void 0 ? l.addEventListener(t, a, {
      passive: u
    }) : l.addEventListener(t, a, !1);
  }
  function Zc(l, t, a, e, u) {
    var n = e;
    if ((t & 1) === 0 && (t & 2) === 0 && e !== null)
      l: for (; ; ) {
        if (e === null) return;
        var i = e.tag;
        if (i === 3 || i === 4) {
          var c = e.stateNode.containerInfo;
          if (c === u) break;
          if (i === 4)
            for (i = e.return; i !== null; ) {
              var f = i.tag;
              if ((f === 3 || f === 4) && i.stateNode.containerInfo === u)
                return;
              i = i.return;
            }
          for (; c !== null; ) {
            if (i = Va(c), i === null) return;
            if (f = i.tag, f === 5 || f === 6 || f === 26 || f === 27) {
              e = n = i;
              continue l;
            }
            c = c.parentNode;
          }
        }
        e = e.return;
      }
    Gf(function() {
      var m = n, g = ni(a), E = [];
      l: {
        var y = hs.get(l);
        if (y !== void 0) {
          var v = ju, N = l;
          switch (l) {
            case "keypress":
              if (Ru(a) === 0) break l;
            case "keydown":
            case "keyup":
              v = h0;
              break;
            case "focusin":
              N = "focus", v = di;
              break;
            case "focusout":
              N = "blur", v = di;
              break;
            case "beforeblur":
            case "afterblur":
              v = di;
              break;
            case "click":
              if (a.button === 2) break l;
            case "auxclick":
            case "dblclick":
            case "mousedown":
            case "mousemove":
            case "mouseup":
            case "mouseout":
            case "mouseover":
            case "contextmenu":
              v = Zf;
              break;
            case "drag":
            case "dragend":
            case "dragenter":
            case "dragexit":
            case "dragleave":
            case "dragover":
            case "dragstart":
            case "drop":
              v = t0;
              break;
            case "touchcancel":
            case "touchend":
            case "touchmove":
            case "touchstart":
              v = v0;
              break;
            case ss:
            case os:
            case ds:
              v = u0;
              break;
            case rs:
              v = S0;
              break;
            case "scroll":
            case "scrollend":
              v = Pr;
              break;
            case "wheel":
              v = p0;
              break;
            case "copy":
            case "cut":
            case "paste":
              v = i0;
              break;
            case "gotpointercapture":
            case "lostpointercapture":
            case "pointercancel":
            case "pointerdown":
            case "pointermove":
            case "pointerout":
            case "pointerover":
            case "pointerup":
              v = Lf;
              break;
            case "toggle":
            case "beforetoggle":
              v = T0;
          }
          var j = (t & 4) !== 0, yl = !j && (l === "scroll" || l === "scrollend"), r = j ? y !== null ? y + "Capture" : null : y;
          j = [];
          for (var s = m, h; s !== null; ) {
            var p = s;
            if (h = p.stateNode, p = p.tag, p !== 5 && p !== 26 && p !== 27 || h === null || r === null || (p = He(s, r), p != null && j.push(
              du(s, p, h)
            )), yl) break;
            s = s.return;
          }
          0 < j.length && (y = new v(
            y,
            N,
            null,
            a,
            g
          ), E.push({ event: y, listeners: j }));
        }
      }
      if ((t & 7) === 0) {
        l: {
          if (y = l === "mouseover" || l === "pointerover", v = l === "mouseout" || l === "pointerout", y && a !== ui && (N = a.relatedTarget || a.fromElement) && (Va(N) || N[Za]))
            break l;
          if ((v || y) && (y = g.window === g ? g : (y = g.ownerDocument) ? y.defaultView || y.parentWindow : window, v ? (N = a.relatedTarget || a.toElement, v = m, N = N ? Va(N) : null, N !== null && (yl = Q(N), j = N.tag, N !== yl || j !== 5 && j !== 27 && j !== 6) && (N = null)) : (v = null, N = m), v !== N)) {
            if (j = Zf, p = "onMouseLeave", r = "onMouseEnter", s = "mouse", (l === "pointerout" || l === "pointerover") && (j = Lf, p = "onPointerLeave", r = "onPointerEnter", s = "pointer"), yl = v == null ? y : Ne(v), h = N == null ? y : Ne(N), y = new j(
              p,
              s + "leave",
              v,
              a,
              g
            ), y.target = yl, y.relatedTarget = h, p = null, Va(g) === m && (j = new j(
              r,
              s + "enter",
              N,
              a,
              g
            ), j.target = h, j.relatedTarget = yl, p = j), yl = p, v && N)
              t: {
                for (j = zh, r = v, s = N, h = 0, p = r; p; p = j(p))
                  h++;
                p = 0;
                for (var q = s; q; q = j(q))
                  p++;
                for (; 0 < h - p; )
                  r = j(r), h--;
                for (; 0 < p - h; )
                  s = j(s), p--;
                for (; h--; ) {
                  if (r === s || s !== null && r === s.alternate) {
                    j = r;
                    break t;
                  }
                  r = j(r), s = j(s);
                }
                j = null;
              }
            else j = null;
            v !== null && jd(
              E,
              y,
              v,
              j,
              !1
            ), N !== null && yl !== null && jd(
              E,
              yl,
              N,
              j,
              !0
            );
          }
        }
        l: {
          if (y = m ? Ne(m) : window, v = y.nodeName && y.nodeName.toLowerCase(), v === "select" || v === "input" && y.type === "file")
            var cl = If;
          else if (kf(y))
            if (Pf)
              cl = H0;
            else {
              cl = U0;
              var C = D0;
            }
          else
            v = y.nodeName, !v || v.toLowerCase() !== "input" || y.type !== "checkbox" && y.type !== "radio" ? m && ei(m.elementType) && (cl = If) : cl = N0;
          if (cl && (cl = cl(l, m))) {
            Ff(
              E,
              cl,
              a,
              g
            );
            break l;
          }
          C && C(l, y, m), l === "focusout" && m && y.type === "number" && m.memoizedProps.value != null && ai(y, "number", y.value);
        }
        switch (C = m ? Ne(m) : window, l) {
          case "focusin":
            (kf(C) || C.contentEditable === "true") && (Ia = C, gi = m, Xe = null);
            break;
          case "focusout":
            Xe = gi = Ia = null;
            break;
          case "mousedown":
            Si = !0;
            break;
          case "contextmenu":
          case "mouseup":
          case "dragend":
            Si = !1, cs(E, a, g);
            break;
          case "selectionchange":
            if (R0) break;
          case "keydown":
          case "keyup":
            cs(E, a, g);
        }
        var w;
        if (hi)
          l: {
            switch (l) {
              case "compositionstart":
                var el = "onCompositionStart";
                break l;
              case "compositionend":
                el = "onCompositionEnd";
                break l;
              case "compositionupdate":
                el = "onCompositionUpdate";
                break l;
            }
            el = void 0;
          }
        else
          Fa ? Wf(l, a) && (el = "onCompositionEnd") : l === "keydown" && a.keyCode === 229 && (el = "onCompositionStart");
        el && (Kf && a.locale !== "ko" && (Fa || el !== "onCompositionStart" ? el === "onCompositionEnd" && Fa && (w = Xf()) : (la = g, fi = "value" in la ? la.value : la.textContent, Fa = !0)), C = On(m, el), 0 < C.length && (el = new Vf(
          el,
          l,
          null,
          a,
          g
        ), E.push({ event: el, listeners: C }), w ? el.data = w : (w = $f(a), w !== null && (el.data = w)))), (w = A0 ? _0(l, a) : x0(l, a)) && (el = On(m, "onBeforeInput"), 0 < el.length && (C = new Vf(
          "onBeforeInput",
          "beforeinput",
          null,
          a,
          g
        ), E.push({
          event: C,
          listeners: el
        }), C.data = w)), gh(
          E,
          l,
          m,
          a,
          g
        );
      }
      Rd(E, t);
    });
  }
  function du(l, t, a) {
    return {
      instance: l,
      listener: t,
      currentTarget: a
    };
  }
  function On(l, t) {
    for (var a = t + "Capture", e = []; l !== null; ) {
      var u = l, n = u.stateNode;
      if (u = u.tag, u !== 5 && u !== 26 && u !== 27 || n === null || (u = He(l, a), u != null && e.unshift(
        du(l, u, n)
      ), u = He(l, t), u != null && e.push(
        du(l, u, n)
      )), l.tag === 3) return e;
      l = l.return;
    }
    return [];
  }
  function zh(l) {
    if (l === null) return null;
    do
      l = l.return;
    while (l && l.tag !== 5 && l.tag !== 27);
    return l || null;
  }
  function jd(l, t, a, e, u) {
    for (var n = t._reactName, i = []; a !== null && a !== e; ) {
      var c = a, f = c.alternate, m = c.stateNode;
      if (c = c.tag, f !== null && f === e) break;
      c !== 5 && c !== 26 && c !== 27 || m === null || (f = m, u ? (m = He(a, n), m != null && i.unshift(
        du(a, m, f)
      )) : u || (m = He(a, n), m != null && i.push(
        du(a, m, f)
      ))), a = a.return;
    }
    i.length !== 0 && l.push({ event: t, listeners: i });
  }
  var Th = /\r\n?/g, Eh = /\u0000|\uFFFD/g;
  function Bd(l) {
    return (typeof l == "string" ? l : "" + l).replace(Th, `
`).replace(Eh, "");
  }
  function Yd(l, t) {
    return t = Bd(t), Bd(l) === t;
  }
  function ml(l, t, a, e, u, n) {
    switch (a) {
      case "children":
        typeof e == "string" ? t === "body" || t === "textarea" && e === "" || Wa(l, e) : (typeof e == "number" || typeof e == "bigint") && t !== "body" && Wa(l, "" + e);
        break;
      case "className":
        Uu(l, "class", e);
        break;
      case "tabIndex":
        Uu(l, "tabindex", e);
        break;
      case "dir":
      case "role":
      case "viewBox":
      case "width":
      case "height":
        Uu(l, a, e);
        break;
      case "style":
        Bf(l, e, n);
        break;
      case "data":
        if (t !== "object") {
          Uu(l, "data", e);
          break;
        }
      case "src":
      case "href":
        if (e === "" && (t !== "a" || a !== "href")) {
          l.removeAttribute(a);
          break;
        }
        if (e == null || typeof e == "function" || typeof e == "symbol" || typeof e == "boolean") {
          l.removeAttribute(a);
          break;
        }
        e = Hu("" + e), l.setAttribute(a, e);
        break;
      case "action":
      case "formAction":
        if (typeof e == "function") {
          l.setAttribute(
            a,
            "javascript:throw new Error('A React form was unexpectedly submitted. If you called form.submit() manually, consider using form.requestSubmit() instead. If you\\'re trying to use event.stopPropagation() in a submit event handler, consider also calling event.preventDefault().')"
          );
          break;
        } else
          typeof n == "function" && (a === "formAction" ? (t !== "input" && ml(l, t, "name", u.name, u, null), ml(
            l,
            t,
            "formEncType",
            u.formEncType,
            u,
            null
          ), ml(
            l,
            t,
            "formMethod",
            u.formMethod,
            u,
            null
          ), ml(
            l,
            t,
            "formTarget",
            u.formTarget,
            u,
            null
          )) : (ml(l, t, "encType", u.encType, u, null), ml(l, t, "method", u.method, u, null), ml(l, t, "target", u.target, u, null)));
        if (e == null || typeof e == "symbol" || typeof e == "boolean") {
          l.removeAttribute(a);
          break;
        }
        e = Hu("" + e), l.setAttribute(a, e);
        break;
      case "onClick":
        e != null && (l.onclick = qt);
        break;
      case "onScroll":
        e != null && ll("scroll", l);
        break;
      case "onScrollEnd":
        e != null && ll("scrollend", l);
        break;
      case "dangerouslySetInnerHTML":
        if (e != null) {
          if (typeof e != "object" || !("__html" in e))
            throw Error(d(61));
          if (a = e.__html, a != null) {
            if (u.children != null) throw Error(d(60));
            l.innerHTML = a;
          }
        }
        break;
      case "multiple":
        l.multiple = e && typeof e != "function" && typeof e != "symbol";
        break;
      case "muted":
        l.muted = e && typeof e != "function" && typeof e != "symbol";
        break;
      case "suppressContentEditableWarning":
      case "suppressHydrationWarning":
      case "defaultValue":
      case "defaultChecked":
      case "innerHTML":
      case "ref":
        break;
      case "autoFocus":
        break;
      case "xlinkHref":
        if (e == null || typeof e == "function" || typeof e == "boolean" || typeof e == "symbol") {
          l.removeAttribute("xlink:href");
          break;
        }
        a = Hu("" + e), l.setAttributeNS(
          "http://www.w3.org/1999/xlink",
          "xlink:href",
          a
        );
        break;
      case "contentEditable":
      case "spellCheck":
      case "draggable":
      case "value":
      case "autoReverse":
      case "externalResourcesRequired":
      case "focusable":
      case "preserveAlpha":
        e != null && typeof e != "function" && typeof e != "symbol" ? l.setAttribute(a, "" + e) : l.removeAttribute(a);
        break;
      case "inert":
      case "allowFullScreen":
      case "async":
      case "autoPlay":
      case "controls":
      case "default":
      case "defer":
      case "disabled":
      case "disablePictureInPicture":
      case "disableRemotePlayback":
      case "formNoValidate":
      case "hidden":
      case "loop":
      case "noModule":
      case "noValidate":
      case "open":
      case "playsInline":
      case "readOnly":
      case "required":
      case "reversed":
      case "scoped":
      case "seamless":
      case "itemScope":
        e && typeof e != "function" && typeof e != "symbol" ? l.setAttribute(a, "") : l.removeAttribute(a);
        break;
      case "capture":
      case "download":
        e === !0 ? l.setAttribute(a, "") : e !== !1 && e != null && typeof e != "function" && typeof e != "symbol" ? l.setAttribute(a, e) : l.removeAttribute(a);
        break;
      case "cols":
      case "rows":
      case "size":
      case "span":
        e != null && typeof e != "function" && typeof e != "symbol" && !isNaN(e) && 1 <= e ? l.setAttribute(a, e) : l.removeAttribute(a);
        break;
      case "rowSpan":
      case "start":
        e == null || typeof e == "function" || typeof e == "symbol" || isNaN(e) ? l.removeAttribute(a) : l.setAttribute(a, e);
        break;
      case "popover":
        ll("beforetoggle", l), ll("toggle", l), Du(l, "popover", e);
        break;
      case "xlinkActuate":
        Rt(
          l,
          "http://www.w3.org/1999/xlink",
          "xlink:actuate",
          e
        );
        break;
      case "xlinkArcrole":
        Rt(
          l,
          "http://www.w3.org/1999/xlink",
          "xlink:arcrole",
          e
        );
        break;
      case "xlinkRole":
        Rt(
          l,
          "http://www.w3.org/1999/xlink",
          "xlink:role",
          e
        );
        break;
      case "xlinkShow":
        Rt(
          l,
          "http://www.w3.org/1999/xlink",
          "xlink:show",
          e
        );
        break;
      case "xlinkTitle":
        Rt(
          l,
          "http://www.w3.org/1999/xlink",
          "xlink:title",
          e
        );
        break;
      case "xlinkType":
        Rt(
          l,
          "http://www.w3.org/1999/xlink",
          "xlink:type",
          e
        );
        break;
      case "xmlBase":
        Rt(
          l,
          "http://www.w3.org/XML/1998/namespace",
          "xml:base",
          e
        );
        break;
      case "xmlLang":
        Rt(
          l,
          "http://www.w3.org/XML/1998/namespace",
          "xml:lang",
          e
        );
        break;
      case "xmlSpace":
        Rt(
          l,
          "http://www.w3.org/XML/1998/namespace",
          "xml:space",
          e
        );
        break;
      case "is":
        Du(l, "is", e);
        break;
      case "innerText":
      case "textContent":
        break;
      default:
        (!(2 < a.length) || a[0] !== "o" && a[0] !== "O" || a[1] !== "n" && a[1] !== "N") && (a = Fr.get(a) || a, Du(l, a, e));
    }
  }
  function Vc(l, t, a, e, u, n) {
    switch (a) {
      case "style":
        Bf(l, e, n);
        break;
      case "dangerouslySetInnerHTML":
        if (e != null) {
          if (typeof e != "object" || !("__html" in e))
            throw Error(d(61));
          if (a = e.__html, a != null) {
            if (u.children != null) throw Error(d(60));
            l.innerHTML = a;
          }
        }
        break;
      case "children":
        typeof e == "string" ? Wa(l, e) : (typeof e == "number" || typeof e == "bigint") && Wa(l, "" + e);
        break;
      case "onScroll":
        e != null && ll("scroll", l);
        break;
      case "onScrollEnd":
        e != null && ll("scrollend", l);
        break;
      case "onClick":
        e != null && (l.onclick = qt);
        break;
      case "suppressContentEditableWarning":
      case "suppressHydrationWarning":
      case "innerHTML":
      case "ref":
        break;
      case "innerText":
      case "textContent":
        break;
      default:
        if (!Mf.hasOwnProperty(a))
          l: {
            if (a[0] === "o" && a[1] === "n" && (u = a.endsWith("Capture"), t = a.slice(2, u ? a.length - 7 : void 0), n = l[$l] || null, n = n != null ? n[a] : null, typeof n == "function" && l.removeEventListener(t, n, u), typeof e == "function")) {
              typeof n != "function" && n !== null && (a in l ? l[a] = null : l.hasAttribute(a) && l.removeAttribute(a)), l.addEventListener(t, e, u);
              break l;
            }
            a in l ? l[a] = e : e === !0 ? l.setAttribute(a, "") : Du(l, a, e);
          }
    }
  }
  function Kl(l, t, a) {
    switch (t) {
      case "div":
      case "span":
      case "svg":
      case "path":
      case "a":
      case "g":
      case "p":
      case "li":
        break;
      case "img":
        ll("error", l), ll("load", l);
        var e = !1, u = !1, n;
        for (n in a)
          if (a.hasOwnProperty(n)) {
            var i = a[n];
            if (i != null)
              switch (n) {
                case "src":
                  e = !0;
                  break;
                case "srcSet":
                  u = !0;
                  break;
                case "children":
                case "dangerouslySetInnerHTML":
                  throw Error(d(137, t));
                default:
                  ml(l, t, n, i, a, null);
              }
          }
        u && ml(l, t, "srcSet", a.srcSet, a, null), e && ml(l, t, "src", a.src, a, null);
        return;
      case "input":
        ll("invalid", l);
        var c = n = i = u = null, f = null, m = null;
        for (e in a)
          if (a.hasOwnProperty(e)) {
            var g = a[e];
            if (g != null)
              switch (e) {
                case "name":
                  u = g;
                  break;
                case "type":
                  i = g;
                  break;
                case "checked":
                  f = g;
                  break;
                case "defaultChecked":
                  m = g;
                  break;
                case "value":
                  n = g;
                  break;
                case "defaultValue":
                  c = g;
                  break;
                case "children":
                case "dangerouslySetInnerHTML":
                  if (g != null)
                    throw Error(d(137, t));
                  break;
                default:
                  ml(l, t, e, g, a, null);
              }
          }
        Cf(
          l,
          n,
          c,
          f,
          m,
          i,
          u,
          !1
        );
        return;
      case "select":
        ll("invalid", l), e = i = n = null;
        for (u in a)
          if (a.hasOwnProperty(u) && (c = a[u], c != null))
            switch (u) {
              case "value":
                n = c;
                break;
              case "defaultValue":
                i = c;
                break;
              case "multiple":
                e = c;
              default:
                ml(l, t, u, c, a, null);
            }
        t = n, a = i, l.multiple = !!e, t != null ? wa(l, !!e, t, !1) : a != null && wa(l, !!e, a, !0);
        return;
      case "textarea":
        ll("invalid", l), n = u = e = null;
        for (i in a)
          if (a.hasOwnProperty(i) && (c = a[i], c != null))
            switch (i) {
              case "value":
                e = c;
                break;
              case "defaultValue":
                u = c;
                break;
              case "children":
                n = c;
                break;
              case "dangerouslySetInnerHTML":
                if (c != null) throw Error(d(91));
                break;
              default:
                ml(l, t, i, c, a, null);
            }
        qf(l, e, u, n);
        return;
      case "option":
        for (f in a)
          if (a.hasOwnProperty(f) && (e = a[f], e != null))
            switch (f) {
              case "selected":
                l.selected = e && typeof e != "function" && typeof e != "symbol";
                break;
              default:
                ml(l, t, f, e, a, null);
            }
        return;
      case "dialog":
        ll("beforetoggle", l), ll("toggle", l), ll("cancel", l), ll("close", l);
        break;
      case "iframe":
      case "object":
        ll("load", l);
        break;
      case "video":
      case "audio":
        for (e = 0; e < ou.length; e++)
          ll(ou[e], l);
        break;
      case "image":
        ll("error", l), ll("load", l);
        break;
      case "details":
        ll("toggle", l);
        break;
      case "embed":
      case "source":
      case "link":
        ll("error", l), ll("load", l);
      case "area":
      case "base":
      case "br":
      case "col":
      case "hr":
      case "keygen":
      case "meta":
      case "param":
      case "track":
      case "wbr":
      case "menuitem":
        for (m in a)
          if (a.hasOwnProperty(m) && (e = a[m], e != null))
            switch (m) {
              case "children":
              case "dangerouslySetInnerHTML":
                throw Error(d(137, t));
              default:
                ml(l, t, m, e, a, null);
            }
        return;
      default:
        if (ei(t)) {
          for (g in a)
            a.hasOwnProperty(g) && (e = a[g], e !== void 0 && Vc(
              l,
              t,
              g,
              e,
              a,
              void 0
            ));
          return;
        }
    }
    for (c in a)
      a.hasOwnProperty(c) && (e = a[c], e != null && ml(l, t, c, e, a, null));
  }
  function Ah(l, t, a, e) {
    switch (t) {
      case "div":
      case "span":
      case "svg":
      case "path":
      case "a":
      case "g":
      case "p":
      case "li":
        break;
      case "input":
        var u = null, n = null, i = null, c = null, f = null, m = null, g = null;
        for (v in a) {
          var E = a[v];
          if (a.hasOwnProperty(v) && E != null)
            switch (v) {
              case "checked":
                break;
              case "value":
                break;
              case "defaultValue":
                f = E;
              default:
                e.hasOwnProperty(v) || ml(l, t, v, null, e, E);
            }
        }
        for (var y in e) {
          var v = e[y];
          if (E = a[y], e.hasOwnProperty(y) && (v != null || E != null))
            switch (y) {
              case "type":
                n = v;
                break;
              case "name":
                u = v;
                break;
              case "checked":
                m = v;
                break;
              case "defaultChecked":
                g = v;
                break;
              case "value":
                i = v;
                break;
              case "defaultValue":
                c = v;
                break;
              case "children":
              case "dangerouslySetInnerHTML":
                if (v != null)
                  throw Error(d(137, t));
                break;
              default:
                v !== E && ml(
                  l,
                  t,
                  y,
                  v,
                  e,
                  E
                );
            }
        }
        ti(
          l,
          i,
          c,
          f,
          m,
          g,
          n,
          u
        );
        return;
      case "select":
        v = i = c = y = null;
        for (n in a)
          if (f = a[n], a.hasOwnProperty(n) && f != null)
            switch (n) {
              case "value":
                break;
              case "multiple":
                v = f;
              default:
                e.hasOwnProperty(n) || ml(
                  l,
                  t,
                  n,
                  null,
                  e,
                  f
                );
            }
        for (u in e)
          if (n = e[u], f = a[u], e.hasOwnProperty(u) && (n != null || f != null))
            switch (u) {
              case "value":
                y = n;
                break;
              case "defaultValue":
                c = n;
                break;
              case "multiple":
                i = n;
              default:
                n !== f && ml(
                  l,
                  t,
                  u,
                  n,
                  e,
                  f
                );
            }
        t = c, a = i, e = v, y != null ? wa(l, !!a, y, !1) : !!e != !!a && (t != null ? wa(l, !!a, t, !0) : wa(l, !!a, a ? [] : "", !1));
        return;
      case "textarea":
        v = y = null;
        for (c in a)
          if (u = a[c], a.hasOwnProperty(c) && u != null && !e.hasOwnProperty(c))
            switch (c) {
              case "value":
                break;
              case "children":
                break;
              default:
                ml(l, t, c, null, e, u);
            }
        for (i in e)
          if (u = e[i], n = a[i], e.hasOwnProperty(i) && (u != null || n != null))
            switch (i) {
              case "value":
                y = u;
                break;
              case "defaultValue":
                v = u;
                break;
              case "children":
                break;
              case "dangerouslySetInnerHTML":
                if (u != null) throw Error(d(91));
                break;
              default:
                u !== n && ml(l, t, i, u, e, n);
            }
        Rf(l, y, v);
        return;
      case "option":
        for (var N in a)
          if (y = a[N], a.hasOwnProperty(N) && y != null && !e.hasOwnProperty(N))
            switch (N) {
              case "selected":
                l.selected = !1;
                break;
              default:
                ml(
                  l,
                  t,
                  N,
                  null,
                  e,
                  y
                );
            }
        for (f in e)
          if (y = e[f], v = a[f], e.hasOwnProperty(f) && y !== v && (y != null || v != null))
            switch (f) {
              case "selected":
                l.selected = y && typeof y != "function" && typeof y != "symbol";
                break;
              default:
                ml(
                  l,
                  t,
                  f,
                  y,
                  e,
                  v
                );
            }
        return;
      case "img":
      case "link":
      case "area":
      case "base":
      case "br":
      case "col":
      case "embed":
      case "hr":
      case "keygen":
      case "meta":
      case "param":
      case "source":
      case "track":
      case "wbr":
      case "menuitem":
        for (var j in a)
          y = a[j], a.hasOwnProperty(j) && y != null && !e.hasOwnProperty(j) && ml(l, t, j, null, e, y);
        for (m in e)
          if (y = e[m], v = a[m], e.hasOwnProperty(m) && y !== v && (y != null || v != null))
            switch (m) {
              case "children":
              case "dangerouslySetInnerHTML":
                if (y != null)
                  throw Error(d(137, t));
                break;
              default:
                ml(
                  l,
                  t,
                  m,
                  y,
                  e,
                  v
                );
            }
        return;
      default:
        if (ei(t)) {
          for (var yl in a)
            y = a[yl], a.hasOwnProperty(yl) && y !== void 0 && !e.hasOwnProperty(yl) && Vc(
              l,
              t,
              yl,
              void 0,
              e,
              y
            );
          for (g in e)
            y = e[g], v = a[g], !e.hasOwnProperty(g) || y === v || y === void 0 && v === void 0 || Vc(
              l,
              t,
              g,
              y,
              e,
              v
            );
          return;
        }
    }
    for (var r in a)
      y = a[r], a.hasOwnProperty(r) && y != null && !e.hasOwnProperty(r) && ml(l, t, r, null, e, y);
    for (E in e)
      y = e[E], v = a[E], !e.hasOwnProperty(E) || y === v || y == null && v == null || ml(l, t, E, y, e, v);
  }
  function Gd(l) {
    switch (l) {
      case "css":
      case "script":
      case "font":
      case "img":
      case "image":
      case "input":
      case "link":
        return !0;
      default:
        return !1;
    }
  }
  function _h() {
    if (typeof performance.getEntriesByType == "function") {
      for (var l = 0, t = 0, a = performance.getEntriesByType("resource"), e = 0; e < a.length; e++) {
        var u = a[e], n = u.transferSize, i = u.initiatorType, c = u.duration;
        if (n && c && Gd(i)) {
          for (i = 0, c = u.responseEnd, e += 1; e < a.length; e++) {
            var f = a[e], m = f.startTime;
            if (m > c) break;
            var g = f.transferSize, E = f.initiatorType;
            g && Gd(E) && (f = f.responseEnd, i += g * (f < c ? 1 : (c - m) / (f - m)));
          }
          if (--e, t += 8 * (n + i) / (u.duration / 1e3), l++, 10 < l) break;
        }
      }
      if (0 < l) return t / l / 1e6;
    }
    return navigator.connection && (l = navigator.connection.downlink, typeof l == "number") ? l : 5;
  }
  var Lc = null, Kc = null;
  function Mn(l) {
    return l.nodeType === 9 ? l : l.ownerDocument;
  }
  function Xd(l) {
    switch (l) {
      case "http://www.w3.org/2000/svg":
        return 1;
      case "http://www.w3.org/1998/Math/MathML":
        return 2;
      default:
        return 0;
    }
  }
  function Qd(l, t) {
    if (l === 0)
      switch (t) {
        case "svg":
          return 1;
        case "math":
          return 2;
        default:
          return 0;
      }
    return l === 1 && t === "foreignObject" ? 0 : l;
  }
  function Jc(l, t) {
    return l === "textarea" || l === "noscript" || typeof t.children == "string" || typeof t.children == "number" || typeof t.children == "bigint" || typeof t.dangerouslySetInnerHTML == "object" && t.dangerouslySetInnerHTML !== null && t.dangerouslySetInnerHTML.__html != null;
  }
  var wc = null;
  function xh() {
    var l = window.event;
    return l && l.type === "popstate" ? l === wc ? !1 : (wc = l, !0) : (wc = null, !1);
  }
  var Zd = typeof setTimeout == "function" ? setTimeout : void 0, Oh = typeof clearTimeout == "function" ? clearTimeout : void 0, Vd = typeof Promise == "function" ? Promise : void 0, Mh = typeof queueMicrotask == "function" ? queueMicrotask : typeof Vd < "u" ? function(l) {
    return Vd.resolve(null).then(l).catch(Dh);
  } : Zd;
  function Dh(l) {
    setTimeout(function() {
      throw l;
    });
  }
  function ga(l) {
    return l === "head";
  }
  function Ld(l, t) {
    var a = t, e = 0;
    do {
      var u = a.nextSibling;
      if (l.removeChild(a), u && u.nodeType === 8)
        if (a = u.data, a === "/$" || a === "/&") {
          if (e === 0) {
            l.removeChild(u), _e(t);
            return;
          }
          e--;
        } else if (a === "$" || a === "$?" || a === "$~" || a === "$!" || a === "&")
          e++;
        else if (a === "html")
          ru(l.ownerDocument.documentElement);
        else if (a === "head") {
          a = l.ownerDocument.head, ru(a);
          for (var n = a.firstChild; n; ) {
            var i = n.nextSibling, c = n.nodeName;
            n[Ue] || c === "SCRIPT" || c === "STYLE" || c === "LINK" && n.rel.toLowerCase() === "stylesheet" || a.removeChild(n), n = i;
          }
        } else
          a === "body" && ru(l.ownerDocument.body);
      a = u;
    } while (a);
    _e(t);
  }
  function Kd(l, t) {
    var a = l;
    l = 0;
    do {
      var e = a.nextSibling;
      if (a.nodeType === 1 ? t ? (a._stashedDisplay = a.style.display, a.style.display = "none") : (a.style.display = a._stashedDisplay || "", a.getAttribute("style") === "" && a.removeAttribute("style")) : a.nodeType === 3 && (t ? (a._stashedText = a.nodeValue, a.nodeValue = "") : a.nodeValue = a._stashedText || ""), e && e.nodeType === 8)
        if (a = e.data, a === "/$") {
          if (l === 0) break;
          l--;
        } else
          a !== "$" && a !== "$?" && a !== "$~" && a !== "$!" || l++;
      a = e;
    } while (a);
  }
  function Wc(l) {
    var t = l.firstChild;
    for (t && t.nodeType === 10 && (t = t.nextSibling); t; ) {
      var a = t;
      switch (t = t.nextSibling, a.nodeName) {
        case "HTML":
        case "HEAD":
        case "BODY":
          Wc(a), Pn(a);
          continue;
        case "SCRIPT":
        case "STYLE":
          continue;
        case "LINK":
          if (a.rel.toLowerCase() === "stylesheet") continue;
      }
      l.removeChild(a);
    }
  }
  function Uh(l, t, a, e) {
    for (; l.nodeType === 1; ) {
      var u = a;
      if (l.nodeName.toLowerCase() !== t.toLowerCase()) {
        if (!e && (l.nodeName !== "INPUT" || l.type !== "hidden"))
          break;
      } else if (e) {
        if (!l[Ue])
          switch (t) {
            case "meta":
              if (!l.hasAttribute("itemprop")) break;
              return l;
            case "link":
              if (n = l.getAttribute("rel"), n === "stylesheet" && l.hasAttribute("data-precedence"))
                break;
              if (n !== u.rel || l.getAttribute("href") !== (u.href == null || u.href === "" ? null : u.href) || l.getAttribute("crossorigin") !== (u.crossOrigin == null ? null : u.crossOrigin) || l.getAttribute("title") !== (u.title == null ? null : u.title))
                break;
              return l;
            case "style":
              if (l.hasAttribute("data-precedence")) break;
              return l;
            case "script":
              if (n = l.getAttribute("src"), (n !== (u.src == null ? null : u.src) || l.getAttribute("type") !== (u.type == null ? null : u.type) || l.getAttribute("crossorigin") !== (u.crossOrigin == null ? null : u.crossOrigin)) && n && l.hasAttribute("async") && !l.hasAttribute("itemprop"))
                break;
              return l;
            default:
              return l;
          }
      } else if (t === "input" && l.type === "hidden") {
        var n = u.name == null ? null : "" + u.name;
        if (u.type === "hidden" && l.getAttribute("name") === n)
          return l;
      } else return l;
      if (l = Tt(l.nextSibling), l === null) break;
    }
    return null;
  }
  function Nh(l, t, a) {
    if (t === "") return null;
    for (; l.nodeType !== 3; )
      if ((l.nodeType !== 1 || l.nodeName !== "INPUT" || l.type !== "hidden") && !a || (l = Tt(l.nextSibling), l === null)) return null;
    return l;
  }
  function Jd(l, t) {
    for (; l.nodeType !== 8; )
      if ((l.nodeType !== 1 || l.nodeName !== "INPUT" || l.type !== "hidden") && !t || (l = Tt(l.nextSibling), l === null)) return null;
    return l;
  }
  function $c(l) {
    return l.data === "$?" || l.data === "$~";
  }
  function kc(l) {
    return l.data === "$!" || l.data === "$?" && l.ownerDocument.readyState !== "loading";
  }
  function Hh(l, t) {
    var a = l.ownerDocument;
    if (l.data === "$~") l._reactRetry = t;
    else if (l.data !== "$?" || a.readyState !== "loading")
      t();
    else {
      var e = function() {
        t(), a.removeEventListener("DOMContentLoaded", e);
      };
      a.addEventListener("DOMContentLoaded", e), l._reactRetry = e;
    }
  }
  function Tt(l) {
    for (; l != null; l = l.nextSibling) {
      var t = l.nodeType;
      if (t === 1 || t === 3) break;
      if (t === 8) {
        if (t = l.data, t === "$" || t === "$!" || t === "$?" || t === "$~" || t === "&" || t === "F!" || t === "F")
          break;
        if (t === "/$" || t === "/&") return null;
      }
    }
    return l;
  }
  var Fc = null;
  function wd(l) {
    l = l.nextSibling;
    for (var t = 0; l; ) {
      if (l.nodeType === 8) {
        var a = l.data;
        if (a === "/$" || a === "/&") {
          if (t === 0)
            return Tt(l.nextSibling);
          t--;
        } else
          a !== "$" && a !== "$!" && a !== "$?" && a !== "$~" && a !== "&" || t++;
      }
      l = l.nextSibling;
    }
    return null;
  }
  function Wd(l) {
    l = l.previousSibling;
    for (var t = 0; l; ) {
      if (l.nodeType === 8) {
        var a = l.data;
        if (a === "$" || a === "$!" || a === "$?" || a === "$~" || a === "&") {
          if (t === 0) return l;
          t--;
        } else a !== "/$" && a !== "/&" || t++;
      }
      l = l.previousSibling;
    }
    return null;
  }
  function $d(l, t, a) {
    switch (t = Mn(a), l) {
      case "html":
        if (l = t.documentElement, !l) throw Error(d(452));
        return l;
      case "head":
        if (l = t.head, !l) throw Error(d(453));
        return l;
      case "body":
        if (l = t.body, !l) throw Error(d(454));
        return l;
      default:
        throw Error(d(451));
    }
  }
  function ru(l) {
    for (var t = l.attributes; t.length; )
      l.removeAttributeNode(t[0]);
    Pn(l);
  }
  var Et = /* @__PURE__ */ new Map(), kd = /* @__PURE__ */ new Set();
  function Dn(l) {
    return typeof l.getRootNode == "function" ? l.getRootNode() : l.nodeType === 9 ? l : l.ownerDocument;
  }
  var Ft = b.d;
  b.d = {
    f: Ch,
    r: Rh,
    D: qh,
    C: jh,
    L: Bh,
    m: Yh,
    X: Xh,
    S: Gh,
    M: Qh
  };
  function Ch() {
    var l = Ft.f(), t = pn();
    return l || t;
  }
  function Rh(l) {
    var t = La(l);
    t !== null && t.tag === 5 && t.type === "form" ? ho(t) : Ft.r(l);
  }
  var Te = typeof document > "u" ? null : document;
  function Fd(l, t, a) {
    var e = Te;
    if (e && typeof t == "string" && t) {
      var u = yt(t);
      u = 'link[rel="' + l + '"][href="' + u + '"]', typeof a == "string" && (u += '[crossorigin="' + a + '"]'), kd.has(u) || (kd.add(u), l = { rel: l, crossOrigin: a, href: t }, e.querySelector(u) === null && (t = e.createElement("link"), Kl(t, "link", l), jl(t), e.head.appendChild(t)));
    }
  }
  function qh(l) {
    Ft.D(l), Fd("dns-prefetch", l, null);
  }
  function jh(l, t) {
    Ft.C(l, t), Fd("preconnect", l, t);
  }
  function Bh(l, t, a) {
    Ft.L(l, t, a);
    var e = Te;
    if (e && l && t) {
      var u = 'link[rel="preload"][as="' + yt(t) + '"]';
      t === "image" && a && a.imageSrcSet ? (u += '[imagesrcset="' + yt(
        a.imageSrcSet
      ) + '"]', typeof a.imageSizes == "string" && (u += '[imagesizes="' + yt(
        a.imageSizes
      ) + '"]')) : u += '[href="' + yt(l) + '"]';
      var n = u;
      switch (t) {
        case "style":
          n = Ee(l);
          break;
        case "script":
          n = Ae(l);
      }
      Et.has(n) || (l = R(
        {
          rel: "preload",
          href: t === "image" && a && a.imageSrcSet ? void 0 : l,
          as: t
        },
        a
      ), Et.set(n, l), e.querySelector(u) !== null || t === "style" && e.querySelector(hu(n)) || t === "script" && e.querySelector(mu(n)) || (t = e.createElement("link"), Kl(t, "link", l), jl(t), e.head.appendChild(t)));
    }
  }
  function Yh(l, t) {
    Ft.m(l, t);
    var a = Te;
    if (a && l) {
      var e = t && typeof t.as == "string" ? t.as : "script", u = 'link[rel="modulepreload"][as="' + yt(e) + '"][href="' + yt(l) + '"]', n = u;
      switch (e) {
        case "audioworklet":
        case "paintworklet":
        case "serviceworker":
        case "sharedworker":
        case "worker":
        case "script":
          n = Ae(l);
      }
      if (!Et.has(n) && (l = R({ rel: "modulepreload", href: l }, t), Et.set(n, l), a.querySelector(u) === null)) {
        switch (e) {
          case "audioworklet":
          case "paintworklet":
          case "serviceworker":
          case "sharedworker":
          case "worker":
          case "script":
            if (a.querySelector(mu(n)))
              return;
        }
        e = a.createElement("link"), Kl(e, "link", l), jl(e), a.head.appendChild(e);
      }
    }
  }
  function Gh(l, t, a) {
    Ft.S(l, t, a);
    var e = Te;
    if (e && l) {
      var u = Ka(e).hoistableStyles, n = Ee(l);
      t = t || "default";
      var i = u.get(n);
      if (!i) {
        var c = { loading: 0, preload: null };
        if (i = e.querySelector(
          hu(n)
        ))
          c.loading = 5;
        else {
          l = R(
            { rel: "stylesheet", href: l, "data-precedence": t },
            a
          ), (a = Et.get(n)) && Ic(l, a);
          var f = i = e.createElement("link");
          jl(f), Kl(f, "link", l), f._p = new Promise(function(m, g) {
            f.onload = m, f.onerror = g;
          }), f.addEventListener("load", function() {
            c.loading |= 1;
          }), f.addEventListener("error", function() {
            c.loading |= 2;
          }), c.loading |= 4, Un(i, t, e);
        }
        i = {
          type: "stylesheet",
          instance: i,
          count: 1,
          state: c
        }, u.set(n, i);
      }
    }
  }
  function Xh(l, t) {
    Ft.X(l, t);
    var a = Te;
    if (a && l) {
      var e = Ka(a).hoistableScripts, u = Ae(l), n = e.get(u);
      n || (n = a.querySelector(mu(u)), n || (l = R({ src: l, async: !0 }, t), (t = Et.get(u)) && Pc(l, t), n = a.createElement("script"), jl(n), Kl(n, "link", l), a.head.appendChild(n)), n = {
        type: "script",
        instance: n,
        count: 1,
        state: null
      }, e.set(u, n));
    }
  }
  function Qh(l, t) {
    Ft.M(l, t);
    var a = Te;
    if (a && l) {
      var e = Ka(a).hoistableScripts, u = Ae(l), n = e.get(u);
      n || (n = a.querySelector(mu(u)), n || (l = R({ src: l, async: !0, type: "module" }, t), (t = Et.get(u)) && Pc(l, t), n = a.createElement("script"), jl(n), Kl(n, "link", l), a.head.appendChild(n)), n = {
        type: "script",
        instance: n,
        count: 1,
        state: null
      }, e.set(u, n));
    }
  }
  function Id(l, t, a, e) {
    var u = (u = J.current) ? Dn(u) : null;
    if (!u) throw Error(d(446));
    switch (l) {
      case "meta":
      case "title":
        return null;
      case "style":
        return typeof a.precedence == "string" && typeof a.href == "string" ? (t = Ee(a.href), a = Ka(
          u
        ).hoistableStyles, e = a.get(t), e || (e = {
          type: "style",
          instance: null,
          count: 0,
          state: null
        }, a.set(t, e)), e) : { type: "void", instance: null, count: 0, state: null };
      case "link":
        if (a.rel === "stylesheet" && typeof a.href == "string" && typeof a.precedence == "string") {
          l = Ee(a.href);
          var n = Ka(
            u
          ).hoistableStyles, i = n.get(l);
          if (i || (u = u.ownerDocument || u, i = {
            type: "stylesheet",
            instance: null,
            count: 0,
            state: { loading: 0, preload: null }
          }, n.set(l, i), (n = u.querySelector(
            hu(l)
          )) && !n._p && (i.instance = n, i.state.loading = 5), Et.has(l) || (a = {
            rel: "preload",
            as: "style",
            href: a.href,
            crossOrigin: a.crossOrigin,
            integrity: a.integrity,
            media: a.media,
            hrefLang: a.hrefLang,
            referrerPolicy: a.referrerPolicy
          }, Et.set(l, a), n || Zh(
            u,
            l,
            a,
            i.state
          ))), t && e === null)
            throw Error(d(528, ""));
          return i;
        }
        if (t && e !== null)
          throw Error(d(529, ""));
        return null;
      case "script":
        return t = a.async, a = a.src, typeof a == "string" && t && typeof t != "function" && typeof t != "symbol" ? (t = Ae(a), a = Ka(
          u
        ).hoistableScripts, e = a.get(t), e || (e = {
          type: "script",
          instance: null,
          count: 0,
          state: null
        }, a.set(t, e)), e) : { type: "void", instance: null, count: 0, state: null };
      default:
        throw Error(d(444, l));
    }
  }
  function Ee(l) {
    return 'href="' + yt(l) + '"';
  }
  function hu(l) {
    return 'link[rel="stylesheet"][' + l + "]";
  }
  function Pd(l) {
    return R({}, l, {
      "data-precedence": l.precedence,
      precedence: null
    });
  }
  function Zh(l, t, a, e) {
    l.querySelector('link[rel="preload"][as="style"][' + t + "]") ? e.loading = 1 : (t = l.createElement("link"), e.preload = t, t.addEventListener("load", function() {
      return e.loading |= 1;
    }), t.addEventListener("error", function() {
      return e.loading |= 2;
    }), Kl(t, "link", a), jl(t), l.head.appendChild(t));
  }
  function Ae(l) {
    return '[src="' + yt(l) + '"]';
  }
  function mu(l) {
    return "script[async]" + l;
  }
  function lr(l, t, a) {
    if (t.count++, t.instance === null)
      switch (t.type) {
        case "style":
          var e = l.querySelector(
            'style[data-href~="' + yt(a.href) + '"]'
          );
          if (e)
            return t.instance = e, jl(e), e;
          var u = R({}, a, {
            "data-href": a.href,
            "data-precedence": a.precedence,
            href: null,
            precedence: null
          });
          return e = (l.ownerDocument || l).createElement(
            "style"
          ), jl(e), Kl(e, "style", u), Un(e, a.precedence, l), t.instance = e;
        case "stylesheet":
          u = Ee(a.href);
          var n = l.querySelector(
            hu(u)
          );
          if (n)
            return t.state.loading |= 4, t.instance = n, jl(n), n;
          e = Pd(a), (u = Et.get(u)) && Ic(e, u), n = (l.ownerDocument || l).createElement("link"), jl(n);
          var i = n;
          return i._p = new Promise(function(c, f) {
            i.onload = c, i.onerror = f;
          }), Kl(n, "link", e), t.state.loading |= 4, Un(n, a.precedence, l), t.instance = n;
        case "script":
          return n = Ae(a.src), (u = l.querySelector(
            mu(n)
          )) ? (t.instance = u, jl(u), u) : (e = a, (u = Et.get(n)) && (e = R({}, a), Pc(e, u)), l = l.ownerDocument || l, u = l.createElement("script"), jl(u), Kl(u, "link", e), l.head.appendChild(u), t.instance = u);
        case "void":
          return null;
        default:
          throw Error(d(443, t.type));
      }
    else
      t.type === "stylesheet" && (t.state.loading & 4) === 0 && (e = t.instance, t.state.loading |= 4, Un(e, a.precedence, l));
    return t.instance;
  }
  function Un(l, t, a) {
    for (var e = a.querySelectorAll(
      'link[rel="stylesheet"][data-precedence],style[data-precedence]'
    ), u = e.length ? e[e.length - 1] : null, n = u, i = 0; i < e.length; i++) {
      var c = e[i];
      if (c.dataset.precedence === t) n = c;
      else if (n !== u) break;
    }
    n ? n.parentNode.insertBefore(l, n.nextSibling) : (t = a.nodeType === 9 ? a.head : a, t.insertBefore(l, t.firstChild));
  }
  function Ic(l, t) {
    l.crossOrigin == null && (l.crossOrigin = t.crossOrigin), l.referrerPolicy == null && (l.referrerPolicy = t.referrerPolicy), l.title == null && (l.title = t.title);
  }
  function Pc(l, t) {
    l.crossOrigin == null && (l.crossOrigin = t.crossOrigin), l.referrerPolicy == null && (l.referrerPolicy = t.referrerPolicy), l.integrity == null && (l.integrity = t.integrity);
  }
  var Nn = null;
  function tr(l, t, a) {
    if (Nn === null) {
      var e = /* @__PURE__ */ new Map(), u = Nn = /* @__PURE__ */ new Map();
      u.set(a, e);
    } else
      u = Nn, e = u.get(a), e || (e = /* @__PURE__ */ new Map(), u.set(a, e));
    if (e.has(l)) return e;
    for (e.set(l, null), a = a.getElementsByTagName(l), u = 0; u < a.length; u++) {
      var n = a[u];
      if (!(n[Ue] || n[Ql] || l === "link" && n.getAttribute("rel") === "stylesheet") && n.namespaceURI !== "http://www.w3.org/2000/svg") {
        var i = n.getAttribute(t) || "";
        i = l + i;
        var c = e.get(i);
        c ? c.push(n) : e.set(i, [n]);
      }
    }
    return e;
  }
  function ar(l, t, a) {
    l = l.ownerDocument || l, l.head.insertBefore(
      a,
      t === "title" ? l.querySelector("head > title") : null
    );
  }
  function Vh(l, t, a) {
    if (a === 1 || t.itemProp != null) return !1;
    switch (l) {
      case "meta":
      case "title":
        return !0;
      case "style":
        if (typeof t.precedence != "string" || typeof t.href != "string" || t.href === "")
          break;
        return !0;
      case "link":
        if (typeof t.rel != "string" || typeof t.href != "string" || t.href === "" || t.onLoad || t.onError)
          break;
        switch (t.rel) {
          case "stylesheet":
            return l = t.disabled, typeof t.precedence == "string" && l == null;
          default:
            return !0;
        }
      case "script":
        if (t.async && typeof t.async != "function" && typeof t.async != "symbol" && !t.onLoad && !t.onError && t.src && typeof t.src == "string")
          return !0;
    }
    return !1;
  }
  function er(l) {
    return !(l.type === "stylesheet" && (l.state.loading & 3) === 0);
  }
  function Lh(l, t, a, e) {
    if (a.type === "stylesheet" && (typeof e.media != "string" || matchMedia(e.media).matches !== !1) && (a.state.loading & 4) === 0) {
      if (a.instance === null) {
        var u = Ee(e.href), n = t.querySelector(
          hu(u)
        );
        if (n) {
          t = n._p, t !== null && typeof t == "object" && typeof t.then == "function" && (l.count++, l = Hn.bind(l), t.then(l, l)), a.state.loading |= 4, a.instance = n, jl(n);
          return;
        }
        n = t.ownerDocument || t, e = Pd(e), (u = Et.get(u)) && Ic(e, u), n = n.createElement("link"), jl(n);
        var i = n;
        i._p = new Promise(function(c, f) {
          i.onload = c, i.onerror = f;
        }), Kl(n, "link", e), a.instance = n;
      }
      l.stylesheets === null && (l.stylesheets = /* @__PURE__ */ new Map()), l.stylesheets.set(a, t), (t = a.state.preload) && (a.state.loading & 3) === 0 && (l.count++, a = Hn.bind(l), t.addEventListener("load", a), t.addEventListener("error", a));
    }
  }
  var lf = 0;
  function Kh(l, t) {
    return l.stylesheets && l.count === 0 && Rn(l, l.stylesheets), 0 < l.count || 0 < l.imgCount ? function(a) {
      var e = setTimeout(function() {
        if (l.stylesheets && Rn(l, l.stylesheets), l.unsuspend) {
          var n = l.unsuspend;
          l.unsuspend = null, n();
        }
      }, 6e4 + t);
      0 < l.imgBytes && lf === 0 && (lf = 62500 * _h());
      var u = setTimeout(
        function() {
          if (l.waitingForImages = !1, l.count === 0 && (l.stylesheets && Rn(l, l.stylesheets), l.unsuspend)) {
            var n = l.unsuspend;
            l.unsuspend = null, n();
          }
        },
        (l.imgBytes > lf ? 50 : 800) + t
      );
      return l.unsuspend = a, function() {
        l.unsuspend = null, clearTimeout(e), clearTimeout(u);
      };
    } : null;
  }
  function Hn() {
    if (this.count--, this.count === 0 && (this.imgCount === 0 || !this.waitingForImages)) {
      if (this.stylesheets) Rn(this, this.stylesheets);
      else if (this.unsuspend) {
        var l = this.unsuspend;
        this.unsuspend = null, l();
      }
    }
  }
  var Cn = null;
  function Rn(l, t) {
    l.stylesheets = null, l.unsuspend !== null && (l.count++, Cn = /* @__PURE__ */ new Map(), t.forEach(Jh, l), Cn = null, Hn.call(l));
  }
  function Jh(l, t) {
    if (!(t.state.loading & 4)) {
      var a = Cn.get(l);
      if (a) var e = a.get(null);
      else {
        a = /* @__PURE__ */ new Map(), Cn.set(l, a);
        for (var u = l.querySelectorAll(
          "link[data-precedence],style[data-precedence]"
        ), n = 0; n < u.length; n++) {
          var i = u[n];
          (i.nodeName === "LINK" || i.getAttribute("media") !== "not all") && (a.set(i.dataset.precedence, i), e = i);
        }
        e && a.set(null, e);
      }
      u = t.instance, i = u.getAttribute("data-precedence"), n = a.get(i) || e, n === e && a.set(null, u), a.set(i, u), this.count++, e = Hn.bind(this), u.addEventListener("load", e), u.addEventListener("error", e), n ? n.parentNode.insertBefore(u, n.nextSibling) : (l = l.nodeType === 9 ? l.head : l, l.insertBefore(u, l.firstChild)), t.state.loading |= 4;
    }
  }
  var yu = {
    $$typeof: X,
    Provider: null,
    Consumer: null,
    _currentValue: M,
    _currentValue2: M,
    _threadCount: 0
  };
  function wh(l, t, a, e, u, n, i, c, f) {
    this.tag = 1, this.containerInfo = l, this.pingCache = this.current = this.pendingChildren = null, this.timeoutHandle = -1, this.callbackNode = this.next = this.pendingContext = this.context = this.cancelPendingCommit = null, this.callbackPriority = 0, this.expirationTimes = $n(-1), this.entangledLanes = this.shellSuspendCounter = this.errorRecoveryDisabledLanes = this.expiredLanes = this.warmLanes = this.pingedLanes = this.suspendedLanes = this.pendingLanes = 0, this.entanglements = $n(0), this.hiddenUpdates = $n(null), this.identifierPrefix = e, this.onUncaughtError = u, this.onCaughtError = n, this.onRecoverableError = i, this.pooledCache = null, this.pooledCacheLanes = 0, this.formState = f, this.incompleteTransitions = /* @__PURE__ */ new Map();
  }
  function ur(l, t, a, e, u, n, i, c, f, m, g, E) {
    return l = new wh(
      l,
      t,
      a,
      i,
      f,
      m,
      g,
      E,
      c
    ), t = 1, n === !0 && (t |= 24), n = ft(3, null, null, t), l.current = n, n.stateNode = l, t = Ci(), t.refCount++, l.pooledCache = t, t.refCount++, n.memoizedState = {
      element: e,
      isDehydrated: a,
      cache: t
    }, Bi(n), l;
  }
  function nr(l) {
    return l ? (l = te, l) : te;
  }
  function ir(l, t, a, e, u, n) {
    u = nr(u), e.context === null ? e.context = u : e.pendingContext = u, e = ia(t), e.payload = { element: a }, n = n === void 0 ? null : n, n !== null && (e.callback = n), a = ca(l, e, t), a !== null && (tt(a, l, t), we(a, l, t));
  }
  function cr(l, t) {
    if (l = l.memoizedState, l !== null && l.dehydrated !== null) {
      var a = l.retryLane;
      l.retryLane = a !== 0 && a < t ? a : t;
    }
  }
  function tf(l, t) {
    cr(l, t), (l = l.alternate) && cr(l, t);
  }
  function fr(l) {
    if (l.tag === 13 || l.tag === 31) {
      var t = Da(l, 67108864);
      t !== null && tt(t, l, 67108864), tf(l, 67108864);
    }
  }
  function sr(l) {
    if (l.tag === 13 || l.tag === 31) {
      var t = ht();
      t = kn(t);
      var a = Da(l, t);
      a !== null && tt(a, l, t), tf(l, t);
    }
  }
  var qn = !0;
  function Wh(l, t, a, e) {
    var u = S.T;
    S.T = null;
    var n = b.p;
    try {
      b.p = 2, af(l, t, a, e);
    } finally {
      b.p = n, S.T = u;
    }
  }
  function $h(l, t, a, e) {
    var u = S.T;
    S.T = null;
    var n = b.p;
    try {
      b.p = 8, af(l, t, a, e);
    } finally {
      b.p = n, S.T = u;
    }
  }
  function af(l, t, a, e) {
    if (qn) {
      var u = ef(e);
      if (u === null)
        Zc(
          l,
          t,
          e,
          jn,
          a
        ), dr(l, e);
      else if (Fh(
        u,
        l,
        t,
        a,
        e
      ))
        e.stopPropagation();
      else if (dr(l, e), t & 4 && -1 < kh.indexOf(l)) {
        for (; u !== null; ) {
          var n = La(u);
          if (n !== null)
            switch (n.tag) {
              case 3:
                if (n = n.stateNode, n.current.memoizedState.isDehydrated) {
                  var i = Aa(n.pendingLanes);
                  if (i !== 0) {
                    var c = n;
                    for (c.pendingLanes |= 2, c.entangledLanes |= 2; i; ) {
                      var f = 1 << 31 - it(i);
                      c.entanglements[1] |= f, i &= ~f;
                    }
                    Ht(n), (sl & 6) === 0 && (Sn = ut() + 500, su(0));
                  }
                }
                break;
              case 31:
              case 13:
                c = Da(n, 2), c !== null && tt(c, n, 2), pn(), tf(n, 2);
            }
          if (n = ef(e), n === null && Zc(
            l,
            t,
            e,
            jn,
            a
          ), n === u) break;
          u = n;
        }
        u !== null && e.stopPropagation();
      } else
        Zc(
          l,
          t,
          e,
          null,
          a
        );
    }
  }
  function ef(l) {
    return l = ni(l), uf(l);
  }
  var jn = null;
  function uf(l) {
    if (jn = null, l = Va(l), l !== null) {
      var t = Q(l);
      if (t === null) l = null;
      else {
        var a = t.tag;
        if (a === 13) {
          if (l = Y(t), l !== null) return l;
          l = null;
        } else if (a === 31) {
          if (l = ul(t), l !== null) return l;
          l = null;
        } else if (a === 3) {
          if (t.stateNode.current.memoizedState.isDehydrated)
            return t.tag === 3 ? t.stateNode.containerInfo : null;
          l = null;
        } else t !== l && (l = null);
      }
    }
    return jn = l, null;
  }
  function or(l) {
    switch (l) {
      case "beforetoggle":
      case "cancel":
      case "click":
      case "close":
      case "contextmenu":
      case "copy":
      case "cut":
      case "auxclick":
      case "dblclick":
      case "dragend":
      case "dragstart":
      case "drop":
      case "focusin":
      case "focusout":
      case "input":
      case "invalid":
      case "keydown":
      case "keypress":
      case "keyup":
      case "mousedown":
      case "mouseup":
      case "paste":
      case "pause":
      case "play":
      case "pointercancel":
      case "pointerdown":
      case "pointerup":
      case "ratechange":
      case "reset":
      case "resize":
      case "seeked":
      case "submit":
      case "toggle":
      case "touchcancel":
      case "touchend":
      case "touchstart":
      case "volumechange":
      case "change":
      case "selectionchange":
      case "textInput":
      case "compositionstart":
      case "compositionend":
      case "compositionupdate":
      case "beforeblur":
      case "afterblur":
      case "beforeinput":
      case "blur":
      case "fullscreenchange":
      case "focus":
      case "hashchange":
      case "popstate":
      case "select":
      case "selectstart":
        return 2;
      case "drag":
      case "dragenter":
      case "dragexit":
      case "dragleave":
      case "dragover":
      case "mousemove":
      case "mouseout":
      case "mouseover":
      case "pointermove":
      case "pointerout":
      case "pointerover":
      case "scroll":
      case "touchmove":
      case "wheel":
      case "mouseenter":
      case "mouseleave":
      case "pointerenter":
      case "pointerleave":
        return 8;
      case "message":
        switch (qr()) {
          case gf:
            return 2;
          case Sf:
            return 8;
          case Au:
          case jr:
            return 32;
          case bf:
            return 268435456;
          default:
            return 32;
        }
      default:
        return 32;
    }
  }
  var nf = !1, Sa = null, ba = null, pa = null, vu = /* @__PURE__ */ new Map(), gu = /* @__PURE__ */ new Map(), za = [], kh = "mousedown mouseup touchcancel touchend touchstart auxclick dblclick pointercancel pointerdown pointerup dragend dragstart drop compositionend compositionstart keydown keypress keyup input textInput copy cut paste click change contextmenu reset".split(
    " "
  );
  function dr(l, t) {
    switch (l) {
      case "focusin":
      case "focusout":
        Sa = null;
        break;
      case "dragenter":
      case "dragleave":
        ba = null;
        break;
      case "mouseover":
      case "mouseout":
        pa = null;
        break;
      case "pointerover":
      case "pointerout":
        vu.delete(t.pointerId);
        break;
      case "gotpointercapture":
      case "lostpointercapture":
        gu.delete(t.pointerId);
    }
  }
  function Su(l, t, a, e, u, n) {
    return l === null || l.nativeEvent !== n ? (l = {
      blockedOn: t,
      domEventName: a,
      eventSystemFlags: e,
      nativeEvent: n,
      targetContainers: [u]
    }, t !== null && (t = La(t), t !== null && fr(t)), l) : (l.eventSystemFlags |= e, t = l.targetContainers, u !== null && t.indexOf(u) === -1 && t.push(u), l);
  }
  function Fh(l, t, a, e, u) {
    switch (t) {
      case "focusin":
        return Sa = Su(
          Sa,
          l,
          t,
          a,
          e,
          u
        ), !0;
      case "dragenter":
        return ba = Su(
          ba,
          l,
          t,
          a,
          e,
          u
        ), !0;
      case "mouseover":
        return pa = Su(
          pa,
          l,
          t,
          a,
          e,
          u
        ), !0;
      case "pointerover":
        var n = u.pointerId;
        return vu.set(
          n,
          Su(
            vu.get(n) || null,
            l,
            t,
            a,
            e,
            u
          )
        ), !0;
      case "gotpointercapture":
        return n = u.pointerId, gu.set(
          n,
          Su(
            gu.get(n) || null,
            l,
            t,
            a,
            e,
            u
          )
        ), !0;
    }
    return !1;
  }
  function rr(l) {
    var t = Va(l.target);
    if (t !== null) {
      var a = Q(t);
      if (a !== null) {
        if (t = a.tag, t === 13) {
          if (t = Y(a), t !== null) {
            l.blockedOn = t, _f(l.priority, function() {
              sr(a);
            });
            return;
          }
        } else if (t === 31) {
          if (t = ul(a), t !== null) {
            l.blockedOn = t, _f(l.priority, function() {
              sr(a);
            });
            return;
          }
        } else if (t === 3 && a.stateNode.current.memoizedState.isDehydrated) {
          l.blockedOn = a.tag === 3 ? a.stateNode.containerInfo : null;
          return;
        }
      }
    }
    l.blockedOn = null;
  }
  function Bn(l) {
    if (l.blockedOn !== null) return !1;
    for (var t = l.targetContainers; 0 < t.length; ) {
      var a = ef(l.nativeEvent);
      if (a === null) {
        a = l.nativeEvent;
        var e = new a.constructor(
          a.type,
          a
        );
        ui = e, a.target.dispatchEvent(e), ui = null;
      } else
        return t = La(a), t !== null && fr(t), l.blockedOn = a, !1;
      t.shift();
    }
    return !0;
  }
  function hr(l, t, a) {
    Bn(l) && a.delete(t);
  }
  function Ih() {
    nf = !1, Sa !== null && Bn(Sa) && (Sa = null), ba !== null && Bn(ba) && (ba = null), pa !== null && Bn(pa) && (pa = null), vu.forEach(hr), gu.forEach(hr);
  }
  function Yn(l, t) {
    l.blockedOn === t && (l.blockedOn = null, nf || (nf = !0, x.unstable_scheduleCallback(
      x.unstable_NormalPriority,
      Ih
    )));
  }
  var Gn = null;
  function mr(l) {
    Gn !== l && (Gn = l, x.unstable_scheduleCallback(
      x.unstable_NormalPriority,
      function() {
        Gn === l && (Gn = null);
        for (var t = 0; t < l.length; t += 3) {
          var a = l[t], e = l[t + 1], u = l[t + 2];
          if (typeof e != "function") {
            if (uf(e || a) === null)
              continue;
            break;
          }
          var n = La(a);
          n !== null && (l.splice(t, 3), t -= 3, ec(
            n,
            {
              pending: !0,
              data: u,
              method: a.method,
              action: e
            },
            e,
            u
          ));
        }
      }
    ));
  }
  function _e(l) {
    function t(f) {
      return Yn(f, l);
    }
    Sa !== null && Yn(Sa, l), ba !== null && Yn(ba, l), pa !== null && Yn(pa, l), vu.forEach(t), gu.forEach(t);
    for (var a = 0; a < za.length; a++) {
      var e = za[a];
      e.blockedOn === l && (e.blockedOn = null);
    }
    for (; 0 < za.length && (a = za[0], a.blockedOn === null); )
      rr(a), a.blockedOn === null && za.shift();
    if (a = (l.ownerDocument || l).$$reactFormReplay, a != null)
      for (e = 0; e < a.length; e += 3) {
        var u = a[e], n = a[e + 1], i = u[$l] || null;
        if (typeof n == "function")
          i || mr(a);
        else if (i) {
          var c = null;
          if (n && n.hasAttribute("formAction")) {
            if (u = n, i = n[$l] || null)
              c = i.formAction;
            else if (uf(u) !== null) continue;
          } else c = i.action;
          typeof c == "function" ? a[e + 1] = c : (a.splice(e, 3), e -= 3), mr(a);
        }
      }
  }
  function yr() {
    function l(n) {
      n.canIntercept && n.info === "react-transition" && n.intercept({
        handler: function() {
          return new Promise(function(i) {
            return u = i;
          });
        },
        focusReset: "manual",
        scroll: "manual"
      });
    }
    function t() {
      u !== null && (u(), u = null), e || setTimeout(a, 20);
    }
    function a() {
      if (!e && !navigation.transition) {
        var n = navigation.currentEntry;
        n && n.url != null && navigation.navigate(n.url, {
          state: n.getState(),
          info: "react-transition",
          history: "replace"
        });
      }
    }
    if (typeof navigation == "object") {
      var e = !1, u = null;
      return navigation.addEventListener("navigate", l), navigation.addEventListener("navigatesuccess", t), navigation.addEventListener("navigateerror", t), setTimeout(a, 100), function() {
        e = !0, navigation.removeEventListener("navigate", l), navigation.removeEventListener("navigatesuccess", t), navigation.removeEventListener("navigateerror", t), u !== null && (u(), u = null);
      };
    }
  }
  function cf(l) {
    this._internalRoot = l;
  }
  Xn.prototype.render = cf.prototype.render = function(l) {
    var t = this._internalRoot;
    if (t === null) throw Error(d(409));
    var a = t.current, e = ht();
    ir(a, e, l, t, null, null);
  }, Xn.prototype.unmount = cf.prototype.unmount = function() {
    var l = this._internalRoot;
    if (l !== null) {
      this._internalRoot = null;
      var t = l.containerInfo;
      ir(l.current, 2, null, l, null, null), pn(), t[Za] = null;
    }
  };
  function Xn(l) {
    this._internalRoot = l;
  }
  Xn.prototype.unstable_scheduleHydration = function(l) {
    if (l) {
      var t = Af();
      l = { blockedOn: null, target: l, priority: t };
      for (var a = 0; a < za.length && t !== 0 && t < za[a].priority; a++) ;
      za.splice(a, 0, l), a === 0 && rr(l);
    }
  };
  var vr = A.version;
  if (vr !== "19.2.7")
    throw Error(
      d(
        527,
        vr,
        "19.2.7"
      )
    );
  b.findDOMNode = function(l) {
    var t = l._reactInternals;
    if (t === void 0)
      throw typeof l.render == "function" ? Error(d(188)) : (l = Object.keys(l).join(","), Error(d(268, l)));
    return l = z(t), l = l !== null ? V(l) : null, l = l === null ? null : l.stateNode, l;
  };
  var Ph = {
    bundleType: 0,
    version: "19.2.7",
    rendererPackageName: "react-dom",
    currentDispatcherRef: S,
    reconcilerVersion: "19.2.7"
  };
  if (typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ < "u") {
    var Qn = __REACT_DEVTOOLS_GLOBAL_HOOK__;
    if (!Qn.isDisabled && Qn.supportsFiber)
      try {
        Oe = Qn.inject(
          Ph
        ), nt = Qn;
      } catch {
      }
  }
  return zu.createRoot = function(l, t) {
    if (!B(l)) throw Error(d(299));
    var a = !1, e = "", u = Eo, n = Ao, i = _o;
    return t != null && (t.unstable_strictMode === !0 && (a = !0), t.identifierPrefix !== void 0 && (e = t.identifierPrefix), t.onUncaughtError !== void 0 && (u = t.onUncaughtError), t.onCaughtError !== void 0 && (n = t.onCaughtError), t.onRecoverableError !== void 0 && (i = t.onRecoverableError)), t = ur(
      l,
      1,
      !1,
      null,
      null,
      a,
      e,
      null,
      u,
      n,
      i,
      yr
    ), l[Za] = t.current, Qc(l), new cf(t);
  }, zu.hydrateRoot = function(l, t, a) {
    if (!B(l)) throw Error(d(299));
    var e = !1, u = "", n = Eo, i = Ao, c = _o, f = null;
    return a != null && (a.unstable_strictMode === !0 && (e = !0), a.identifierPrefix !== void 0 && (u = a.identifierPrefix), a.onUncaughtError !== void 0 && (n = a.onUncaughtError), a.onCaughtError !== void 0 && (i = a.onCaughtError), a.onRecoverableError !== void 0 && (c = a.onRecoverableError), a.formState !== void 0 && (f = a.formState)), t = ur(
      l,
      1,
      !0,
      t,
      a ?? null,
      e,
      u,
      f,
      n,
      i,
      c,
      yr
    ), t.context = nr(null), a = t.current, e = ht(), e = kn(e), u = ia(e), u.callback = null, ca(a, u, e), a = e, t.current.lanes = a, De(t, a), Ht(t), l[Za] = t.current, Qc(l), new Xn(t);
  }, zu.version = "19.2.7", zu;
}
var xr;
function dm() {
  if (xr) return sf.exports;
  xr = 1;
  function x() {
    if (!(typeof __REACT_DEVTOOLS_GLOBAL_HOOK__ > "u" || typeof __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE != "function"))
      try {
        __REACT_DEVTOOLS_GLOBAL_HOOK__.checkDCE(x);
      } catch (A) {
        console.error(A);
      }
  }
  return x(), sf.exports = om(), sf.exports;
}
var rm = dm(), Tl = mf();
class Tu extends Error {
  constructor(A, _, d, B) {
    super(A), this.name = "SupportError", this.status = _, this.details = d, this.code = B;
  }
}
class hm {
  constructor(A = {}) {
    const _ = A.basePath ?? "/support-api";
    if (!_.startsWith("/") || _.startsWith("//") || /[?#\\]/.test(_))
      throw new TypeError("basePath must be a same-origin absolute path");
    this.basePath = _.replace(/\/$/, ""), this.fetch = A.fetch ?? globalThis.fetch.bind(globalThis), this.document = A.document ?? globalThis.document, this.storage = A.storage, this.storageKey = A.storageKey ?? "support-websites:guest-recovery", this.activeInterval = Math.max(A.activeInterval ?? 5e3, 1e3), this.hiddenInterval = Math.max(A.hiddenInterval ?? 3e4, this.activeInterval), this.pollers = /* @__PURE__ */ new Set(), this.controllers = /* @__PURE__ */ new Set(), this.disposed = !1;
  }
  async request(A, { method: _ = "GET", body: d, signal: B } = {}) {
    if (this.disposed) throw new Tu("Client has been disposed", 0);
    const Q = new AbortController();
    this.controllers.add(Q);
    // Forward cancellation without AbortSignal.any, which older browsers lack.
    const abortFromCaller = () => Q.abort(B.reason);
    try {
      if (B?.aborted) abortFromCaller();
      else B?.addEventListener("abort", abortFromCaller, { once: true });
      const ul = await this.fetch(`${this.basePath}${A}`, {
        method: _,
        credentials: "same-origin",
        cache: "no-store",
        headers: { Accept: "application/json", ...d !== void 0 ? { "Content-Type": "application/json" } : {} },
        ...d !== void 0 ? { body: JSON.stringify(d) } : {},
        signal: Q.signal
      }), D = ul.status === 204 ? {} : await ul.json();
      if (!ul.ok) throw new Tu(D.error ?? `HTTP ${ul.status}`, ul.status, D.details, D.code);
      return D;
    } finally {
      B?.removeEventListener("abort", abortFromCaller);
      this.controllers.delete(Q);
    }
  }
  createSession(A, _) {
    return String(A ?? "").trim() ? this.request("/session", {
      method: "POST",
      body: { name: String(A).trim(), ..._ === void 0 ? {} : { email: String(_).trim() } }
    }) : Promise.reject(new TypeError("Visitor name is required"));
  }
  getSession() {
    return this.request("/session");
  }
  listTickets({ before: A, limit: _ } = {}) {
    const d = new URLSearchParams();
    if (A !== void 0 && d.set("before", String(this.id(A))), _ !== void 0) {
      if (!Number.isInteger(_) || _ < 1 || _ > 100) throw new TypeError("limit must be between 1 and 100");
      d.set("limit", String(_));
    }
    return this.request(`/tickets${d.size ? `?${d}` : ""}`);
  }
  createTicket({ subject: A, body: _, clientRequestId: d = crypto.randomUUID() }) {
    return this.request("/tickets", { method: "POST", body: { subject: A, body: _, clientRequestId: d } });
  }
  getMessages(A, _ = 0, d = {}) {
    return this.request(`/tickets/${this.id(A)}/messages?after=${encodeURIComponent(_)}`, d);
  }
  sendMessage(A, _, d = crypto.randomUUID()) {
    return this.request(`/tickets/${this.id(A)}/messages`, { method: "POST", body: { body: _, clientMessageId: d } });
  }
  rate(A, _, d = "") {
    return this.request(`/tickets/${this.id(A)}/rating`, { method: "POST", body: { rating: _, comment: d } });
  }
  id(A) {
    if (!/^[1-9]\d*$/.test(String(A))) throw new TypeError("A positive numeric ticket ID is required");
    return A;
  }
  /** Show the guest code and its expiry. Persist only by explicit opt-in. */
  async exportRecoveryCode({ persist: A = !1 } = {}) {
    const _ = await this.request("/session/recovery-code", { method: "POST", body: {} });
    return A && this.storage && this.storage.setItem(this.storageKey, _.expiresAt ? JSON.stringify(_) : _.recoveryCode), _;
  }
  async recover(A) {
    if (!String(A ?? "").trim()) throw new TypeError("Recovery code is required");
    return this.request("/session/recover", {
      method: "POST",
      body: { recoveryCode: String(A).trim() }
    });
  }
  async recoverRemembered() {
    var _;
    let A;
    try {
      A = (_ = this.storage) == null ? void 0 : _.getItem(this.storageKey);
    } catch {
      return null;
    }
    if (!A) return null;
    if (A.startsWith("{"))
      try {
        const d = JSON.parse(A);
        if (!(Date.parse(d.expiresAt) > Date.now()))
          return this.storage.removeItem(this.storageKey), null;
        A = d.recoveryCode;
      } catch {
        return null;
      }
    try {
      return await this.recover(A);
    } catch (d) {
      if (d.code === "SESSION_INVALID")
        try {
          this.storage.removeItem(this.storageKey);
        } catch {
        }
      throw d;
    }
  }
  /** Fragment is never sent to the web server. Strip it before any network request. */
  async recoverFromFragment(A = globalThis.location, _ = globalThis.history) {
    const d = new URLSearchParams(A.hash.replace(/^#/, "")), B = d.get("support-recovery");
    return B ? (d.delete("support-recovery"), _.replaceState(_.state, "", `${A.pathname}${A.search}${d.size ? `#${d}` : ""}`), this.recover(B)) : null;
  }
  /** Schedules the next request only after the previous one settles: no overlaps. */
  watchMessages(A, _, { after: d = 0, onError: B = () => {
  }, signal: Q } = {}) {
    var I, $;
    if (this.id(A), this.disposed) throw new Tu("Client has been disposed", 0);
    let Y = d, ul = 0, D, z = !1, V;
    const R = () => {
      var W;
      return ((W = this.document) == null ? void 0 : W.visibilityState) === "hidden" ? this.hiddenInterval : this.activeInterval;
    }, G = () => {
      var W, X;
      z = !0, clearTimeout(D), V == null || V.abort(), this.pollers.delete(G), (X = (W = this.document) == null ? void 0 : W.removeEventListener) == null || X.call(W, "visibilitychange", El), Q == null || Q.removeEventListener("abort", G);
    }, bl = (W) => {
      z || (D = setTimeout(ol, W));
    }, ol = async () => {
      if (z) return;
      V = new AbortController();
      let W = !1;
      try {
        const X = await this.getMessages(A, Y, { signal: V.signal });
        if (z) return;
        const pl = X.messages ?? [];
        await _(pl, X), pl.length && (Y = X.nextCursor ?? pl.at(-1).id), W = X.hasMore === !0, ul = 0;
      } catch (X) {
        if (z || X.name === "AbortError") return;
        if (ul += 1, B(X), [401, 403, 404, 410].includes(X.status)) {
          G();
          return;
        }
      } finally {
        V = void 0;
      }
      bl(W ? 0 : Math.min(R() * 2 ** Math.min(ul, 4), 12e4));
    }, El = () => {
      !V && !z && (clearTimeout(D), bl(R()));
    };
    return this.pollers.add(G), ($ = (I = this.document) == null ? void 0 : I.addEventListener) == null || $.call(I, "visibilitychange", El), Q == null || Q.addEventListener("abort", G, { once: !0 }), Q != null && Q.aborted ? G() : bl(0), G;
  }
  stopPolling() {
    for (const A of [...this.pollers]) A();
  }
  /** Clear this site's bridge cookie when its own account logs out; retain history. */
  async logout() {
    return this.stopPolling(), this.request("/session/logout", { method: "POST", body: {} });
  }
  /** Explicitly revokes guest access on the platform; ticket history remains. */
  async forget() {
    var _;
    this.stopPolling();
    const A = await this.request("/session/forget", { method: "POST", body: {} });
    try {
      (_ = this.storage) == null || _.removeItem(this.storageKey);
    } catch {
    }
    return A;
  }
  dispose() {
    this.stopPolling();
    for (const A of this.controllers) A.abort();
    this.disposed = !0;
  }
}
const mm = { NEW: "Ожидает ответа", IN_PROGRESS: "В работе", CLOSED: "Завершено" }, Or = ["Технический вопрос", "Общий вопрос"], Mr = /^[A-HJ-NP-Z2-9]{4}$/, ym = new Intl.DateTimeFormat("ru-RU", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit" }), vm = new Intl.DateTimeFormat("ru-RU", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit" });
function gm(x) {
  if (!/^#[a-f\d]{6}$/i.test(x)) return;
  const [A, _, d] = Array.from({ length: 3 }, (Q, Y) => {
    const ul = Number.parseInt(x.slice(1 + Y * 2, 3 + Y * 2), 16) / 255;
    return ul <= 0.04045 ? ul / 12.92 : ((ul + 0.055) / 1.055) ** 2.4;
  }), B = 0.2126 * A + 0.7152 * _ + 0.0722 * d;
  return { "--header-color": x, "--header-text": B > 0.179 ? "#000" : "#fff" };
}
function Zn(x) {
  return x instanceof Tu && x.status > 0 && x.status < 500 ? x.message : "Не удалось связаться с поддержкой. Попробуйте ещё раз.";
}
function Sm(x) {
  const A = Date.parse(x.createdAt);
  return Number.isFinite(A) ? `${x.subject} · ${vm.format(A)}` : x.subject;
}
function bm({ color: x }) {
  const [A, _] = Tl.useState(!1), d = Tl.useRef(null), B = Tl.useRef({});
  function Q() {
    var Y;
    _(!1), (Y = d.current) == null || Y.focus();
  }
  return /* @__PURE__ */ H.jsxs("div", { className: "widget", children: [
    A && /* @__PURE__ */ H.jsx(pm, { close: Q, colors: gm(x), retries: B.current }),
    /* @__PURE__ */ H.jsxs(
      "button",
      {
        className: "launcher",
        ref: d,
        type: "button",
        "aria-controls": A ? "chat-panel" : void 0,
        "aria-expanded": A,
        onClick: () => A ? Q() : _(!0),
        children: [
          /* @__PURE__ */ H.jsx("span", { className: "chat-icon", "aria-hidden": "true" }),
          "Поддержка"
        ]
      }
    )
  ] });
}
function pm({ close: x, colors: A, retries: _ }) {
  const [d] = Tl.useState(() => new hm({
    fetch: (b, M) => fetch(new URL(String(b), location.origin), { ...M, redirect: "error" })
  })), [B, Q] = Tl.useState("loading"), [Y, ul] = Tl.useState(null), [D, z] = Tl.useState([]), [V, R] = Tl.useState(null), [G, bl] = Tl.useState(null), [ol, El] = Tl.useState(!1), [I, $] = Tl.useState(""), [W, X] = Tl.useState(null), [pl, Jl] = Tl.useState(!1), ql = Tl.useRef(null), F = Tl.useRef(null), Yl = Tl.useRef(null);
  Tl.useEffect(() => {
    var b;
    return (b = ql.current) == null || b.focus(), at(), () => d.dispose();
  }, [d]);
  function Gl(b) {
    X(null), $(""), bl(b), Q(b ? "chat" : "new");
  }
  async function Ct(b) {
    const M = await d.listTickets();
    ul(b), z(M.tickets), R(M.hasMore ? M.nextCursor : null), Gl(M.tickets[0] ?? null);
  }
  async function at() {
    Q("loading"), $("");
    try {
      const { visitor: b } = await d.getSession();
      await Ct(b);
    } catch (b) {
      ul(null), z([]), R(null), b instanceof Tu && b.status === 401 ? Gl(null) : ($(Zn(b)), Q("error"));
    }
  }
  async function Cl(b) {
    El(!0), $("");
    try {
      await b();
    } catch (M) {
      $(Zn(M));
    } finally {
      El(!1);
    }
  }
  async function Mt() {
    const { recoveryCode: b, expiresAt: M } = await d.exportRecoveryCode(), k = Date.parse(M ?? "");
    if (!Mr.test(b) || !Number.isFinite(k)) {
      $("Мост сайта не вернул короткий код восстановления.");
      return;
    }
    Jl(!1), X({ code: b, expiresAt: k });
  }
  async function At() {
    var b;
    if (W)
      try {
        await navigator.clipboard.writeText(W.code), Jl(!0);
      } catch {
        (b = F.current) == null || b.select(), $("Скопируйте выделенный код.");
      }
  }
  function et(b) {
    b.preventDefault();
    const M = new FormData(b.currentTarget), k = String(M.get("name") ?? "").trim(), tl = String(M.get("email") ?? "").trim(), o = String(M.get("subject") ?? ""), T = String(M.get("body") ?? "").trim(), O = (Y == null ? void 0 : Y.kind) === "account" ? Y : null;
    if (!T || !Or.includes(o) || !O && (!k || !tl)) {
      $("Заполните поля обращения.");
      return;
    }
    Cl(async () => {
      var il;
      const U = JSON.stringify([O == null ? void 0 : O.id, k, tl, o, T]);
      ((il = _.ticket) == null ? void 0 : il.form) !== U && (_.ticket = { form: U, id: crypto.randomUUID() });
      const Z = O ?? (await d.createSession(k, tl)).visitor;
      ul(Z);
      const { ticket: J } = await d.createTicket({ subject: o, body: T, clientRequestId: _.ticket.id });
      _.ticket = void 0, z((Xl) => [J, ...Xl.filter((Al) => Al.id !== J.id)]), Gl(J), Z.kind === "guest" && !D.length && await Mt();
    });
  }
  function S(b) {
    b.preventDefault();
    const M = String(new FormData(b.currentTarget).get("code") ?? "").trim().toUpperCase();
    if (!Mr.test(M)) {
      $("Введите четыре символа кода.");
      return;
    }
    Cl(async () => {
      var tl;
      const { visitor: k } = await d.recover(M);
      _.ticket = void 0, _.message = void 0, await Ct(k), (tl = ql.current) == null || tl.focus();
    });
  }
  return /* @__PURE__ */ H.jsxs(
    "section",
    {
      id: "chat-panel",
      className: `chat-panel${B === "chat" ? " chat-panel--thread" : ""}`,
      "aria-labelledby": "chat-title",
      onKeyDown: (b) => {
        b.key === "Escape" && (b.stopPropagation(), x());
      },
      children: [
        /* @__PURE__ */ H.jsxs("header", { className: "chat-head", style: A, children: [
          /* @__PURE__ */ H.jsxs("div", { children: [
            /* @__PURE__ */ H.jsx("h2", { id: "chat-title", ref: ql, tabIndex: -1, children: "Чат с поддержкой" }),
            G && /* @__PURE__ */ H.jsx("p", { role: "status", children: mm[G.status] })
          ] }),
          /* @__PURE__ */ H.jsx("button", { className: "close", type: "button", "aria-label": "Свернуть чат", onClick: x, children: "×" })
        ] }),
        B === "loading" && /* @__PURE__ */ H.jsx("p", { className: "loading", role: "status", children: "Загружаем чат…" }),
        B === "error" && /* @__PURE__ */ H.jsx("button", { className: "text-action retry", onClick: () => void at(), children: "Повторить загрузку" }),
        D.length > 0 && (B === "chat" || B === "new") && /* @__PURE__ */ H.jsxs("div", { className: "history", children: [
          /* @__PURE__ */ H.jsxs(
            "select",
            {
              "aria-label": "Ваши обращения",
              value: (G == null ? void 0 : G.id) ?? "",
              disabled: ol,
              onChange: (b) => Gl(D.find((M) => M.id === Number(b.target.value)) ?? null),
              children: [
                /* @__PURE__ */ H.jsx("option", { value: "", children: "Новое обращение" }),
                D.map((b) => /* @__PURE__ */ H.jsx("option", { value: b.id, children: Sm(b) }, b.id))
              ]
            }
          ),
          V && /* @__PURE__ */ H.jsx("button", { className: "text-action", type: "button", disabled: ol, onClick: () => void Cl(async () => {
            const b = await d.listTickets({ before: V });
            z((M) => [...M, ...b.tickets.filter((k) => !M.some((tl) => tl.id === k.id))]), R(b.hasMore ? b.nextCursor : null);
          }), children: "Ещё" })
        ] }),
        B === "new" && /* @__PURE__ */ H.jsxs("form", { className: "chat-form", onSubmit: et, children: [
          (Y == null ? void 0 : Y.kind) !== "account" && /* @__PURE__ */ H.jsxs(H.Fragment, { children: [
            /* @__PURE__ */ H.jsxs("label", { children: [
              "Ваше имя",
              /* @__PURE__ */ H.jsx("input", { name: "name", autoComplete: "name", defaultValue: Y == null ? void 0 : Y.name, maxLength: 120, required: !0 })
            ] }),
            /* @__PURE__ */ H.jsxs("label", { children: [
              "Email",
              /* @__PURE__ */ H.jsx("input", { name: "email", type: "email", autoComplete: "email", maxLength: 254, required: !0 })
            ] })
          ] }),
          /* @__PURE__ */ H.jsxs("label", { children: [
            "Тема",
            /* @__PURE__ */ H.jsxs("select", { name: "subject", defaultValue: "", required: !0, children: [
              /* @__PURE__ */ H.jsx("option", { value: "", disabled: !0, children: "Выберите тему" }),
              Or.map((b) => /* @__PURE__ */ H.jsx("option", { children: b }, b))
            ] })
          ] }),
          /* @__PURE__ */ H.jsxs("label", { children: [
            "Сообщение",
            /* @__PURE__ */ H.jsx("textarea", { name: "body", rows: 2, maxLength: 12e3, required: !0 })
          ] }),
          /* @__PURE__ */ H.jsx("button", { className: "primary", disabled: ol, children: ol ? "Отправляем…" : "Начать чат" }),
          (Y == null ? void 0 : Y.kind) !== "account" && /* @__PURE__ */ H.jsx("button", { className: "text-action", type: "button", disabled: ol, onClick: () => {
            $(""), Q("recover");
          }, children: "У меня есть код" })
        ] }),
        B === "recover" && /* @__PURE__ */ H.jsxs("form", { className: "chat-form", onSubmit: S, children: [
          /* @__PURE__ */ H.jsxs("label", { children: [
            "Код восстановления",
            /* @__PURE__ */ H.jsx(
              "input",
              {
                name: "code",
                autoComplete: "off",
                autoCapitalize: "characters",
                spellCheck: !1,
                autoFocus: !0,
                maxLength: 4,
                minLength: 4,
                pattern: "[A-HJ-NP-Za-hj-np-z2-9]{4}",
                required: !0
              }
            )
          ] }),
          /* @__PURE__ */ H.jsx("button", { className: "primary", disabled: ol, children: ol ? "Восстанавливаем…" : "Восстановить чат" }),
          /* @__PURE__ */ H.jsx("button", { className: "text-action", type: "button", disabled: ol, onClick: () => Gl(null), children: "К новому обращению" })
        ] }),
        B === "chat" && G && /* @__PURE__ */ H.jsxs(H.Fragment, { children: [
          W && /* @__PURE__ */ H.jsxs("section", { className: "recovery", "aria-labelledby": "recovery-title", children: [
            /* @__PURE__ */ H.jsxs("div", { className: "recovery-heading", children: [
              /* @__PURE__ */ H.jsx("h3", { id: "recovery-title", children: "Сохраните код" }),
              /* @__PURE__ */ H.jsxs("time", { dateTime: new Date(W.expiresAt).toISOString(), children: [
                "До ",
                ym.format(W.expiresAt)
              ] })
            ] }),
            /* @__PURE__ */ H.jsxs("div", { className: "recovery-actions", children: [
              /* @__PURE__ */ H.jsx("input", { ref: F, value: W.code, "aria-label": "Ваш код восстановления", readOnly: !0 }),
              /* @__PURE__ */ H.jsx("button", { type: "button", className: "text-action", onClick: () => void At(), "aria-live": "polite", children: pl ? "Скопировано" : "Скопировать" }),
              /* @__PURE__ */ H.jsx("button", { type: "button", className: "text-action", onClick: () => {
                X(null), requestAnimationFrame(() => {
                  var b;
                  return (b = Yl.current) == null ? void 0 : b.focus();
                });
              }, children: "Готово" })
            ] }),
            /* @__PURE__ */ H.jsx("p", { children: "На другом устройстве выберите «У меня есть код»." })
          ] }),
          (Y == null ? void 0 : Y.kind) === "guest" && !W && /* @__PURE__ */ H.jsx(
            "button",
            {
              type: "button",
              ref: Yl,
              className: "text-action show-code",
              disabled: ol,
              onClick: () => void Cl(Mt),
              children: "Показать код восстановления"
            }
          ),
          /* @__PURE__ */ H.jsx(
            zm,
            {
              ticket: G,
              support: d,
              retries: _,
              onTicket: bl,
              onError: $,
              onNew: () => Gl(null)
            },
            G.id
          )
        ] }),
        I && /* @__PURE__ */ H.jsx("p", { className: "feedback", role: "alert", children: I })
      ]
    }
  );
}
function zm({ ticket: x, support: A, retries: _, onTicket: d, onError: B, onNew: Q }) {
  const [Y, ul] = Tl.useState([]), [D, z] = Tl.useState(""), [V, R] = Tl.useState(!1), G = Tl.useRef(null), bl = Tl.useRef(!0);
  function ol(I) {
    I.length && ul(($) => {
      const W = new Map($.map((X) => [X.id, X]));
      for (const X of I) W.set(X.id, X);
      return Array.from(W.values()).sort((X, pl) => X.id - pl.id);
    });
  }
  Tl.useEffect(() => {
    const I = A.watchMessages(x.id, ($, W) => {
      var X;
      ol($), W.ticket && d(W.ticket), ((X = W.ticket) == null ? void 0 : X.status) === "CLOSED" && !W.hasMore && I();
    }, { onError: ($) => B(Zn($)) });
    return I;
  }, [A, x.id, d, B]), Tl.useEffect(() => {
    bl.current && G.current && (G.current.scrollTop = G.current.scrollHeight);
  }, [Y]);
  async function El(I) {
    var X;
    I.preventDefault();
    const $ = D.trim();
    if (!$ || V) return;
    const W = JSON.stringify([x.id, $]);
    ((X = _.message) == null ? void 0 : X.form) !== W && (_.message = { form: W, id: crypto.randomUUID() }), R(!0), B("");
    try {
      const { message: pl } = await A.sendMessage(x.id, $, _.message.id);
      _.message = void 0, bl.current = !0, ol([pl]), z((Jl) => Jl.trim() === $ ? "" : Jl);
    } catch (pl) {
      B(Zn(pl));
    } finally {
      R(!1);
    }
  }
  return /* @__PURE__ */ H.jsxs(H.Fragment, { children: [
    /* @__PURE__ */ H.jsx("div", { className: "chat-log", ref: G, role: "log", "aria-label": "Сообщения", tabIndex: 0, onScroll: (I) => Tm(I.currentTarget, bl), children: Y.map((I) => /* @__PURE__ */ H.jsxs("article", { className: `message ${I.authorType}`, children: [
      I.authorType !== "system" && /* @__PURE__ */ H.jsx("small", { children: I.authorType === "visitor" ? "Вы" : "Поддержка" }),
      /* @__PURE__ */ H.jsx("p", { children: I.body })
    ] }, I.id)) }),
    x.status === "CLOSED" ? /* @__PURE__ */ H.jsx("button", { className: "primary restart", type: "button", onClick: Q, children: "Новое обращение" }) : /* @__PURE__ */ H.jsxs("form", { className: "composer", onSubmit: (I) => void El(I), children: [
      /* @__PURE__ */ H.jsx(
        "textarea",
        {
          value: D,
          onChange: (I) => z(I.target.value),
          "aria-label": "Сообщение поддержке",
          placeholder: "Сообщение…",
          rows: 1,
          maxLength: 12e3,
          required: !0
        }
      ),
      /* @__PURE__ */ H.jsx("button", { className: "primary", type: "submit", disabled: V, children: "Отправить" })
    ] })
  ] });
}
function Tm(x, A) {
  A.current = x.scrollHeight - x.clientHeight - x.scrollTop < 32;
}
const Em = ':host{all:initial;font:14px/1.5 system-ui,sans-serif;color:#242d26;--green: #264b3c;--muted: #54635a;--edge: #d7dfd8}*,*:before,*:after{box-sizing:border-box}h2,h3,p{margin:0}button,input,select,textarea{font:inherit}button{cursor:pointer}button:disabled{cursor:default;opacity:.6}:focus-visible{outline:2px solid #328358;outline-offset:3px}.widget{position:fixed;z-index:1000;inset-inline-end:max(24px,env(safe-area-inset-right));bottom:max(24px,env(safe-area-inset-bottom));width:min(404px,calc(100% - 48px));display:grid;justify-items:end;gap:12px;pointer-events:none}.widget>*{pointer-events:auto}.launcher,.primary{min-height:44px;padding:8px 18px;border:1px solid transparent;border-radius:10px;background:var(--green);color:#fff;font-weight:650}.launcher{display:inline-flex;align-items:center;gap:10px;min-height:52px;padding-inline:20px;border-radius:999px;box-shadow:0 8px 28px #172f2226}.chat-icon{width:17px;height:13px;border:1.5px solid currentColor;border-radius:5px;position:relative}.chat-icon:after{content:"";position:absolute;bottom:-3px;left:3px;width:4px;height:4px;background:var(--green);border:solid currentColor;border-width:0 0 1.5px 1.5px;transform:skewY(-32deg)}.chat-panel{display:flex;flex-direction:column;width:100%;max-height:calc(100dvh - max(24px,env(safe-area-inset-bottom)) - 82px);overflow:hidden;border:1px solid var(--edge);border-radius:17px;background:#fff;box-shadow:0 16px 70px #25342b28;overflow-wrap:anywhere}.chat-panel--thread{height:520px}.chat-head{flex:none;display:flex;align-items:center;justify-content:space-between;gap:8px;padding:10px 12px 10px 16px;background:var(--header-color, var(--green));color:var(--header-text, #fff)}.chat-head h2{font-size:18px}.chat-head p{font-size:13px}.chat-head :focus-visible{outline-color:currentColor}.close{flex:none;width:44px;height:44px;border:1px solid currentColor;border-radius:8px;background:transparent;color:inherit;font-size:24px;line-height:1}.loading{padding:16px}.chat-form{display:grid;gap:12px;min-height:0;padding:16px;overflow-y:auto;overscroll-behavior:contain}label{display:grid;gap:4px;font-weight:600}input,textarea,select{width:100%;min-height:44px;padding:9px 10px;border:1px solid #aeb9af;border-radius:8px;background:#fbfcfa;color:#242d26}select:invalid{color:var(--muted)}textarea{resize:vertical}.history{flex:none;display:grid;grid-template-columns:minmax(0,1fr) auto;gap:8px;padding:8px 10px 0}.history select{grid-column:1 / -1}.history select:has(+button){grid-column:1}.chat-log{flex:1;min-height:0;display:flex;flex-direction:column;gap:10px;padding:12px;overflow-y:auto;overscroll-behavior:contain;background:#f9fbf8}.chat-log:focus-visible{outline-offset:-3px}.message{flex:none;width:fit-content;max-width:90%;padding:9px 11px;border:1px solid var(--edge);border-radius:3px 11px 11px;background:#fff;white-space:pre-wrap}.message.visitor{align-self:flex-end;border-color:#c3dbc2;border-radius:11px 3px 11px 11px;background:#e1eee0}.message.system{max-width:100%;align-self:center;border:0;background:transparent;color:var(--muted);text-align:center;font-size:12px}.message small{display:block;margin-bottom:2px;color:var(--muted);font-size:12px;font-weight:600}.composer{flex:none;display:grid;grid-template-columns:minmax(0,1fr) auto;align-items:end;gap:8px;padding:8px 10px;border-top:1px solid var(--edge)}.composer textarea{min-width:0;max-height:90px;field-sizing:content;resize:none}.composer .primary{padding-inline:12px}.text-action{min-height:44px;padding:6px 0;border:0;background:transparent;color:var(--green);font-weight:650;text-decoration:underline;text-underline-offset:.2em}.feedback{flex:none;padding:6px 12px;color:#8d2923;font-size:13px}.restart,.retry{flex:none;margin:8px 10px}.recovery{flex:none;margin:8px 10px 6px;padding:6px 9px;border:1px solid #b9d1c0;border-radius:10px;background:#edf5ee}.recovery-heading{display:flex;flex-wrap:wrap;align-items:baseline;justify-content:space-between;gap:0 10px}.recovery h3{font-size:14px}.recovery :is(p,time){color:var(--muted);font-size:12px}.recovery input{width:75px;padding:5px 8px;font:700 17px ui-monospace,monospace;letter-spacing:.12em}.recovery-actions{display:flex;flex-wrap:wrap;align-items:center;gap:8px;margin-top:3px;font-size:13px}.recovery-actions button:last-child{margin-inline-start:auto}.show-code{flex:none;align-self:flex-start;margin-inline:12px;font-size:13px}@media(max-width:600px){.widget{inset-inline-end:max(10px,env(safe-area-inset-right));bottom:max(12px,env(safe-area-inset-bottom));width:calc(100% - max(10px,env(safe-area-inset-right)) - max(10px,env(safe-area-inset-left)))}.chat-panel{max-height:calc(100dvh - max(12px,env(safe-area-inset-bottom)) - 74px)}:is(input,textarea,select){font-size:16px}}@media(max-height:420px){.recovery{max-height:120px;overflow-y:auto}.chat-panel--thread{max-height:calc(100dvh - max(12px,env(safe-area-inset-bottom)) - 12px)}.widget:has(.chat-panel--thread) .launcher{display:none}}', Dr = "megapolis-support", Ur = new CSSStyleSheet();
Ur.replaceSync(Em);
class Nr extends HTMLElement {
  constructor() {
    super(...arguments);
    bu(this, "surface", this.attachShadow({ mode: "open" }));
    bu(this, "root");
    bu(this, "identity", 0);
  }
  connectedCallback() {
    this.surface.adoptedStyleSheets = [Ur], this.root = rm.createRoot(this.surface), this.renderWidget();
  }
  disconnectedCallback() {
    var _;
    (_ = this.root) == null || _.unmount(), this.root = void 0;
  }
  attributeChangedCallback() {
    this.renderWidget();
  }
  /** Clear the open view when the host site changes identity without reloading. */
  refreshSession() {
    this.identity += 1, this.renderWidget();
  }
  renderWidget() {
    var d;
    const _ = this.getAttribute("header-color") ?? "";
    (d = this.root) == null || d.render(/* @__PURE__ */ H.jsx(bm, { color: _ }, this.identity));
  }
}
bu(Nr, "observedAttributes", ["header-color"]);
customElements.get(Dr) || customElements.define(Dr, Nr);
