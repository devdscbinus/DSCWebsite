/* @ds-bundle: {"format":4,"namespace":"DSC","components":[{"name":"Button"},{"name":"Chip"},{"name":"Input"},{"name":"Card"},{"name":"Table"},{"name":"Checkbox"},{"name":"Radio"},{"name":"CodeBlock"},{"name":"Reveal"},{"name":"Stats"}]} */
(function () {
  var React = window.React;
  var h = React.createElement;

  function cx() {
    return Array.prototype.filter.call(arguments, Boolean).join(" ");
  }
  function without(props, keys) {
    var out = {};
    Object.keys(props).forEach(function (k) {
      if (keys.indexOf(k) === -1) out[k] = props[k];
    });
    return out;
  }

  function Button(props) {
    var rest = without(props, ["variant", "className", "children"]);
    rest.type = props.type || "button";
    rest.className = cx("dsc-btn", "dsc-btn--" + (props.variant || "primary"), props.className);
    return h("button", rest, props.children);
  }

  function Chip(props) {
    var rest = without(props, ["running", "className", "children"]);
    rest.className = cx("dsc-chip", props.running && "dsc-chip--running", props.className);
    return h("span", rest, props.children);
  }

  function Input(props) {
    var autoId = React.useId();
    var id = props.id || autoId;
    var rest = without(props, ["label", "prefix", "className", "id"]);
    rest.id = id;
    rest.className = "dsc-input__control";
    var box = h("div", { className: cx("dsc-input", props.className) },
      props.prefix ? h("span", { className: "dsc-input__prefix", "aria-hidden": "true" }, props.prefix) : null,
      h("input", rest));
    return h("div", { className: "dsc-field" },
      props.label ? h("label", { className: "dsc-field__label", htmlFor: id }, props.label) : null,
      box);
  }

  function Card(props) {
    var rest = without(props, ["eyebrow", "title", "active", "className", "children"]);
    rest.className = cx("dsc-card", props.active && "dsc-card--active", props.className);
    return h("section", rest,
      props.eyebrow ? h("p", { className: "dsc-card__eyebrow" }, props.eyebrow) : null,
      props.title ? h("h3", { className: "dsc-card__title" }, props.title) : null,
      h("div", { className: "dsc-card__body" }, props.children));
  }

  function Table(props) {
    var columns = props.columns || [];
    var rows = props.rows || [];
    return h("table", { className: cx("dsc-table", props.className) },
      h("thead", null, h("tr", null, columns.map(function (c) {
        return h("th", { key: c.key, className: c.align === "right" ? "is-right" : undefined }, c.label);
      }))),
      h("tbody", null, rows.map(function (r, i) {
        return h("tr", { key: i, className: i === props.activeIndex ? "is-active" : undefined },
          columns.map(function (c) {
            return h("td", { key: c.key, className: c.align === "right" ? "is-right" : undefined }, r[c.key]);
          }));
      })));
  }

  function choice(type) {
    return function (props) {
      var rest = without(props, ["label", "className"]);
      rest.type = type;
      rest.className = "dsc-check__input";
      return h("label", { className: cx("dsc-check", props.className) },
        h("input", rest),
        h("span", { className: "dsc-check__box", "aria-hidden": "true" }),
        props.label ? h("span", null, props.label) : null);
    };
  }
  var Checkbox = choice("checkbox");
  var Radio = choice("radio");

  function CodeBlock(props) {
    var rest = without(props, ["className", "children"]);
    rest.className = cx("dsc-code", props.className);
    return h("pre", rest, h("code", null, props.children));
  }

  function Reveal(props) {
    var ref = React.useRef(null);
    var state = React.useState(false);
    var seen = state[0], setSeen = state[1];
    React.useEffect(function () {
      var el = ref.current;
      if (!el) return;
      if (typeof IntersectionObserver === "undefined") { setSeen(true); return; }
      var io = new IntersectionObserver(function (entries) {
        entries.forEach(function (e) {
          if (e.isIntersecting) { setSeen(true); io.disconnect(); }
        });
      }, { threshold: 0.15 });
      io.observe(el);
      return function () { io.disconnect(); };
    }, []);
    var style = props.delay ? Object.assign({ "--reveal-delay": props.delay + "ms" }, props.style) : props.style;
    var rest = without(props, ["delay", "className", "style", "children"]);
    rest.ref = ref;
    rest.style = style;
    rest.className = cx("dsc-reveal", seen && "is-visible", props.className);
    return h("div", rest, props.children);
  }

  function Stats(props) {
    var items = props.items || [];
    return h("div", { className: cx("dsc-stats", props.className) }, items.map(function (it, i) {
      return h("div", { key: i, className: "dsc-stat" },
        h("p", { className: "dsc-stat__value" }, it.value),
        h("p", { className: "dsc-stat__label" }, it.label));
    }));
  }

  window.DSC = { Button: Button, Chip: Chip, Input: Input, Card: Card, Table: Table, Checkbox: Checkbox, Radio: Radio, CodeBlock: CodeBlock, Reveal: Reveal, Stats: Stats };
})();
