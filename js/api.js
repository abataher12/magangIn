
/* MagangIn - API Connector */
window.MI = window.MI || {};

(function () {
  MI.api = {
    request: async function (url, options) {
      options = options || {};

      var method = (options.method || "GET").toUpperCase();
      var headers = Object.assign({}, options.headers || {});

      if (options.body) {
        headers["Content-Type"] = "application/json";
      }

      if (!["GET", "HEAD", "OPTIONS"].includes(method)) {
        headers["X-Requested-With"] = "magangin";
      }

      var response = await fetch(url, {
        method: method,
        headers: headers,
        credentials: "same-origin",
        body: options.body
          ? JSON.stringify(options.body)
          : undefined
      });

      var data = await response.json();

      if (!response.ok) {
        throw new Error(data.error || "Terjadi kesalahan");
      }

      return data;
    },

    get: function (url) {
      return this.request(url);
    },

    post: function (url, body) {
      return this.request(url, {
        method: "POST",
        body: body
      });
    },

    patch: function (url, body) {
      return this.request(url, {
        method: "PATCH",
        body: body
      });
    },

        put: function (url, body) {
      return this.request(url, {
        method: "PUT",
        body: body
      });
    },


upload: async function (url, file) {
  var formData = new FormData();
  formData.append("file", file);

  var response = await fetch(url, {
    method: "POST",
    credentials: "same-origin",
    headers: {
      "X-Requested-With": "magangin"
    },
    body: formData
  });

  var data = await response.json();

  if (!response.ok) {
    throw new Error(data.error || "Gagal mengunggah file");
  }

  return data;
}

  };
})();
