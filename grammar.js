/// <reference types="tree-sitter-cli/dsl" />
// @ts-check

module.exports = grammar({
  name: "loom",

  extras: ($) => [/\s/, $.line_comment, $.block_comment],

  word: ($) => $.identifier,

  conflicts: ($) => [[$.return_statement]],

  rules: {
    source_file: ($) => repeat($._item),

    _item: ($) =>
      choice(
        $.state_declaration,
        $.let_declaration,
        $.var_declaration,
        $.type_declaration,
        $.enum_declaration,
        $.component_declaration,
        $.function_declaration,
        $.view_declaration,
        $.action_declaration,
        $.try_catch_statement,
        $.return_statement,
        $.expression_statement,
        $.block,
      ),

    state_declaration: ($) =>
      seq(
        "state",
        field("name", $.identifier),
        optional(seq(":", field("type", $.type_identifier))),
        optional(seq("=", field("value", $._expression))),
        optional(";"),
      ),

    let_declaration: ($) =>
      seq(
        "let",
        field("name", $.identifier),
        optional(seq(":", field("type", $.type_identifier))),
        optional(seq("=", field("value", $._expression))),
        optional(";"),
      ),

    var_declaration: ($) =>
      seq(
        "var",
        field("name", $.identifier),
        optional(seq(":", field("type", $.type_identifier))),
        optional(seq("=", field("value", $._expression))),
        optional(";"),
      ),

    type_declaration: ($) =>
      seq(
        "type",
        field("name", $.type_identifier),
        "=",
        field("type", $.type_identifier),
        optional(";"),
      ),

    enum_declaration: ($) =>
      seq(
        "enum",
        field("name", $.type_identifier),
        "{",
        optional(
          seq($.enum_case, repeat(seq(",", $.enum_case)), optional(",")),
        ),
        "}",
      ),

    enum_case: ($) =>
      seq(
        field("name", $.identifier),
        optional(seq("(", optional($._parameter_list), ")")),
      ),

    component_declaration: ($) =>
      seq(
        "component",
        field("name", $.type_identifier),
        optional(seq("(", optional($._parameter_list), ")")),
        $.block,
      ),

    function_declaration: ($) =>
      seq(
        optional("async"),
        "func",
        field("name", $.identifier),
        "(",
        optional($._parameter_list),
        ")",
        optional(seq("->", field("return_type", $.type_identifier))),
        $.block,
      ),

    view_declaration: ($) =>
      seq(
        "view",
        field("name", $.type_identifier),
        optional(seq("(", optional($._parameter_list), ")")),
        $.block,
      ),

    action_declaration: ($) =>
      seq(
        optional("async"),
        "action",
        field("name", $.identifier),
        "(",
        optional($._parameter_list),
        ")",
        optional(seq("->", field("return_type", $.type_identifier))),
        $.block,
      ),

    _parameter_list: ($) =>
      seq($.parameter, repeat(seq(",", $.parameter)), optional(",")),

    parameter: ($) =>
      seq(
        field("name", $.identifier),
        optional(seq(":", field("type", $.type_identifier))),
      ),

    block: ($) => seq("{", repeat($._statement), "}"),

    _statement: ($) =>
      choice(
        $.state_declaration,
        $.let_declaration,
        $.var_declaration,
        $.try_catch_statement,
        $.return_statement,
        $.expression_statement,
        $.block,
      ),

    try_catch_statement: ($) =>
      seq(
        "try",
        field("body", $.block),
        "catch",
        optional(field("error", $.identifier)),
        field("handler", $.block),
      ),

    return_statement: ($) =>
      seq(
        choice(prec.dynamic(1, seq("return", $._expression)), "return"),
        optional(";"),
      ),

    expression_statement: ($) => seq($._expression, optional(";")),

    _expression: ($) =>
      choice(
        $.ternary_expression,
        $.binary_expression,
        $.unary_expression,
        $.await_expression,
        $.binding_expression,
        $.call_expression,
        $.member_expression,
        $.primary_expression,
      ),

    ternary_expression: ($) =>
      prec.right(
        1,
        seq(
          field("condition", $._expression),
          "?",
          field("consequence", $._expression),
          ":",
          field("alternative", $._expression),
        ),
      ),

    binary_expression: ($) =>
      choice(
        prec.left(
          2,
          seq(
            $._expression,
            choice("==", "!=", "<", "<=", ">", ">="),
            $._expression,
          ),
        ),
        prec.left(3, seq($._expression, choice("+", "-"), $._expression)),
        prec.left(4, seq($._expression, choice("*", "/"), $._expression)),
        prec.right(1, seq($._expression, "=", $._expression)),
      ),

    unary_expression: ($) =>
      prec.right(5, seq(choice("!", "-"), $._expression)),

    await_expression: ($) => prec.right(5, seq("await", $._expression)),

    binding_expression: ($) => prec.right(6, seq("$", $.identifier)),

    call_expression: ($) =>
      prec(
        7,
        seq(
          field("function", choice($.identifier, $.member_expression)),
          "(",
          optional($._argument_list),
          ")",
        ),
      ),

    member_expression: ($) =>
      prec.left(
        7,
        seq(
          field("object", $._expression),
          ".",
          field("property", $.identifier),
        ),
      ),

    _argument_list: ($) =>
      seq($._expression, repeat(seq(",", $._expression)), optional(",")),

    primary_expression: ($) =>
      choice(
        $.identifier,
        $.type_identifier,
        $.string_literal,
        $.number_literal,
        $.boolean_literal,
        $.array_literal,
        seq("(", $._expression, ")"),
      ),

    array_literal: ($) => seq("[", optional($._argument_list), "]"),

    type_identifier: ($) => /[A-Z][A-Za-z0-9_]*/,
    identifier: ($) => /[a-z_][A-Za-z0-9_]*/,

    string_literal: ($) => seq('"', repeat(choice(/[^"\\]+/, /\\./)), '"'),

    number_literal: ($) => /\d+(\.\d+)?/,

    boolean_literal: ($) => choice("true", "false"),

    line_comment: ($) => token(seq("//", /.*/)),
    block_comment: ($) => token(seq("/*", /[^*]*\*+([^/*][^*]*\*+)*/, "/")),
  },
});
