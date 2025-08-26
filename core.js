(function () {

  //region HttpWrapper
  const HttpWrapper = function () {
    this._method = HTTP.GET;
		this._url = undefined;
		this._payload = {};
		this.beforeCallback = undefined;
		this.successCallback = undefined;
		this.failureCallback = undefined;
		this.errorCallback = undefined;
		this.doneCallback = undefined;
  };

  HttpWrapper.prototype.method = function (method) {
    method = isString(method) ? method : '';
    switch (method.toLowerCase) {
      case HTTP.POST:
        this._method = HTTP.POST;
        break;
      case HTTP.PATCH:
        this._method = HTTP.PATCH;
        break;
      case HTTP.PUT:
        this._method = HTTP.PUT;
        break;
      case HTTP.DELETE:
        this._method = HTTP.DELETE;
        break;
    }
  };

  HttpWrapper.prototype.url = function (url) {
    this._url = url || '';
  };

  HttpWrapper.prototype.payload = function (payload) {
    this._payload = payload || {};
  };

  HttpWrapper.prototype.onBefore = function (beforeCallback) {
    if (!isFunction(beforeCallback)) {
      console.warn('before callback is not function. checking type');
      return;
    }
    this.beforeCallback = beforeCallback;
  };

  HttpWrapper.prototype.onSuccess = function (successCallback) {
    if (!isFunction(successCallback)) {
      console.warn('success callback is not function. checking type');
      return;
    }
    this.successCallback = successCallback;
  };

  HttpWrapper.prototype.onFailure = function (failureCallback) {
    if (!isFunction(failureCallback)) {
      console.warn('failure callback is not function. checking type');
      return;
    }
    this.failureCallback = failureCallback;
  };

  HttpWrapper.prototype.onError = function (errorCallback) {
    if (!isFunction(errorCallback)) {
      console.warn('error callback is not function. checking type');
      return;
    }
    this.errorCallback = errorCallback;
  };

  HttpWrapper.prototype.onDone = function (doneCallback) {
    if (!isFunction(doneCallback)) {
      console.warn('done callback is not function. checking type');
      return;
    }
    this.doneCallback = doneCallback;
  };

  HttpWrapper.prototype.hasBody = function () {
    return [HTTP.POST, HTTP.PUT, HTTP.PATCH].indexOf(this._method) > -1;
  };

  //endregion

  const XHRHelper = function () {
    this.constructor();
  };

  XHRHelper.prototype = Object.create(HttpWrapper.prototype);
  XHRHelper.prototype.call = function () {
    const self = this;
    const request = new XMLHttpRequest();

    request.onloadstart = function () {
      if (isFunction(self.beforeCallback)) {
        self.beforeCallback();
      }
    };

    request.onerror = function () {
      if (isFunction(self.errorCallback)) {
        self.errorCallback();
      }
    };

    request.onload = function () {
      if (!this.readyState === XMLHttpRequest.DONE) return;
      let _response = undefined;
      try {
        _response = JSON.parse(this.responseText);
      } catch (err) {
        _response = this.responseText;
      }
      if (isSuccess(this.status)) {
        if (isFunction(self.successCallback)) {
          self.successCallback(_response);
        }
      } else {
        if (isFunction(self.failureCallback)) {
          self.failureCallback(_response);
        } else {
          console.error(_response);
        }
      }
    };

    request.onloadend = function () {
      if (isFunction(self.doneCallback)) {
        self.doneCallback();
      }
    };

    request.open(this._method, this.getUrl());
    request.send(this._payload);
  };

  XHRHelper.prototype.getUrl = function () {
    if (isEmpty(this._payload) || this.hasBody()) {
      return this._url;
    }
    const query = objectToQuery(this._payload);
    return ''.concat(this._url, '?', query);
  };

  const AxiosHelper = function () {
    if (!window.axios) {
      throw new Error('not yet loaded axios.');
    }
    this.constructor();
  };
  AxiosHelper.prototype = Object.create(HttpWrapper.prototype);

  AxiosHelper.prototype.call = function () {
    const self = this;

    if (isFunction(self.beforeCallback)) {
      self.beforeCallback();
    }

    axios.request(self._url, self._payload)
			.then(function (response) {
        console.log(response);
			})
			.catch(function(err) {
				// if (isFunction(self.errorCallback)) {
				// 	self.errorCallback(err);
				// 	return false;
				// }

        console.error(err);
			})
			.then(function () {
				if (isFunction(self.doneCallback)) {
					self.doneCallback();
					return false;
				}
			});
  };
  


  const HTTP = function () {
    if (!isHttp(this)) {
      throw new Error('add a `new` keyword');
    }
    this.instance = HttpWrapperFactory(arguments[0]);
    return this;
  };

  HTTP.prototype.get = function (url) {
    this.instance.method(HTTP.GET);
    this.instance.url(url);
    return this;
  };

  HTTP.prototype.post = function (url) {
    this.instance.method(HTTP.POST);
    this.instance.url(url);
    return this;
  };

  HTTP.prototype.put = function (url) {
    this.instance.method(HTTP.PUT);
    this.instance.url(url);
    return this;
  };

  HTTP.prototype.patch = function (url) {
    this.instance.method(HTTP.PATCH);
    this.instance.url(url);
    return this;
  };

  HTTP.prototype.delete = function (url) {
    this.instance.method(HTTP.DELETE);
    this.instance.url(url);
    return this;
  };

  HTTP.prototype.payload = function (payload) {
    this.instance.payload(payload);
    return this;
  };

  HTTP.prototype.onBefore = function (beforeCallback) {
    this.instance.onBefore(beforeCallback);
    return this;
  };

  HTTP.prototype.onSuccess = function (successCallback) {
    this.instance.onSuccess(successCallback);
    return this;
  };

  HTTP.prototype.onFailure = function (failureCallback) {
    this.instance.onFailure(failureCallback);
    return this;
  };

  HTTP.prototype.onError = function (errorCallback) {
    this.instance.onError(errorCallback);
    return this;
  };

  HTTP.prototype.onDone = function (doneCallback) {
    this.instance.onDone(doneCallback);
    return this;
  };

  HTTP.prototype.call = function () {
    this.instance.call();
  };

  HTTP.XHR = 'xhr';
  HTTP.AXIOS = 'axios';
  HTTP.AJAX = 'ajax';
  HTTP.FETCH = 'fetch'; // default

  HTTP.GET = 'get'; // default
  HTTP.POST = 'post';
  HTTP.PUT = 'put';
  HTTP.PATCH = 'patch';
  HTTP.DELETE = 'delete';

  HTTP.get = function (url) {
    const http = new HTTP(getWindowHttpHandler());
    http.instance.method(HTTP.GET);
    http.instance.url(url);
    return http;
  };

  HTTP.post = function (url) {
    const http = new HTTP(getWindowHttpHandler());
    http.instance.method(HTTP.POST);
    http.instance.url(url);
    return http;
  };

  HTTP.put = function (url) {
    const http = new HTTP(getWindowHttpHandler());
    http.instance.method(HTTP.PUT);
    http.instance.url(url);
    return http;
  };

  HTTP.patch = function (url) {
    const http = new HTTP(getWindowHttpHandler());
    http.instance.method(HTTP.PATCH);
    http.instance.url(url);
    return http;
  };

  HTTP.delete = function (url) {
    const http = new HTTP(getWindowHttpHandler());
    http.instance.method(HTTP.DELETE);
    http.instance.url(url);
    return http;
  };

  const isHttp = function (target) {
    return target instanceof HTTP;
  };

  const isString = function (target) {
    return callToString(target) === '[object String]';
  };

  const isFunction = function (target) {
    return callToString(target) === '[object Function]';
  };

  const callToString = function (target) {
    return Object.prototype.toString.call(target);
  };

  const isEmpty = function (object) {
    return !object || Object.keys(object).length === 0;
  };

  const objectToQuery = function (object) {
    if (isEmpty(object)) {
      return '';
    }

    return Object.keys(object).filter(function (k) {
      return object[k] != null;
    }).map(function (k) {
      const v = encodeURIComponent(object[k]);
      return [k, v].join('=');
    }).join('&');
  };

  const deepCopy = function(data) {
    let _ = {};

    // console.log(typeof data);
    if (Array.isArray(data)) {            // 배열 체크
        _ = data.slice().map(function(v) {
            return deepCopy(v);
        });
    } else if (data !== null && typeof data === 'object') {   // 객체 체크
        for (let attr in data) {
          if (data.hasOwnProperty(attr) || data[attr] !== undefined) {
              _[attr] = deepCopy(data[attr]);
          }
        }
    } else {      // 원시값 체크
        _ = data;
    }

    return _;
  };

  const isSuccess = function (httpCode) {
    return httpCode > 0 && Math.floor(httpCode / 100) === 2;
  };

  const HttpWrapperFactory = function (instanceType) {
    instanceType = isString(instanceType) ? instanceType : '';
    switch (instanceType) {
      case HTTP.AJAX:
        return null;
      case HTTP.AXIOS:
        return new AxiosHelper();
      default:
        return new XHRHelper();
    }
  };

  const getWindowHttpHandler = function () {
    // 우선 순위
    // 1. axios
    // 2. ajax
    // 3. fetch
    // 4. xhr

    if (window.axios) {
      return HTTP.AXIOS;
    }

    if (window.$) {
      return HTTP.AJAX;
    }

    // if (window.fetch) {
    //   return null;
    // }

    return HTTP.AXIOS;
  };

  if (!window.HTTP) {
    window.HTTP = HTTP;
  }

})();