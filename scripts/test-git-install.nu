#!/usr/bin/env nu

def main [] {
    let repo_root = ($env.PWD | path expand)
    let run_id = (random chars --length 10)
    let tmp_dir = ($repo_root | path join ".tmp" $"git-install-($run_id)")
    let pkg_repo = ($tmp_dir | path join "jsonschema-repo")
    let consumer_dir = ($tmp_dir | path join "consumer")

    try {
        mkdir $pkg_repo ($consumer_dir | path join "src")

        let files = (^git -C $repo_root ls-files --cached --others --exclude-standard | lines | where { |p| ($p | str length) > 0 })
        for rel in $files {
            let src_path = ($repo_root | path join $rel)
            let dst_path = ($pkg_repo | path join $rel)
            if ($src_path | path exists) or ((^test -L $src_path | complete).exit_code == 0) {
                mkdir ($dst_path | path dirname)
                ^cp -a $src_path $dst_path
            }
        }

        ^git -C $pkg_repo init -b main | ignore
        ^git -C $pkg_repo config user.email "smoke@jsonschema-blood.invalid"
        ^git -C $pkg_repo config user.name "Smoke Test"
        ^git -C $pkg_repo add -A
        ^git -C $pkg_repo commit --no-verify -m "chore(smoke): snapshot for git install test" | ignore
        ^git -C $pkg_repo tag v0.0.1-smoke

        let repo_url = $"file://($pkg_repo)"

        [
            "Package {"
            "    name: \"consumer\""
            "    src: \"src\""
            "    deps: ["
            $"        Dep { name: \"jsonschema\", source: .Git { url: \"($repo_url)\", tag: \"v0.0.1-smoke\" } }"
            "    ]"
            "}"
        ] | str join "\n" | save -f ($consumer_dir | path join "package.blood")

        let consumer_test = r#'namespace consumer

test "external consumer uses jsonschema over .Git dependency" {
    let reg = jsonschema.Registry.new()
    reg.add(
        "https://example.com/types.json",
        std.json.Value.parse("{\"$$defs\": {\"email\": {\"type\": \"string\", \"format\": \"email\"}}}")?,
    )
    let raw = std.json.Value.parse("{\"type\": \"object\", \"required\": [\"email\"], \"properties\": {\"email\": {\"$$ref\": \"https://example.com/types.json#/$$defs/email\"}}, \"additionalProperties\": false}")?
    let schema = jsonschema.Schema.compile_with(raw, jsonschema.CompileOptions {
        registry: .Some(reg),
        format_assertion: true,
    })?

    assert schema.is_valid(std.json.Value.parse("{\"email\": \"dev@example.com\"}")?)
    assert !schema.is_valid(std.json.Value.parse("{\"email\": \"dev@example.com\", \"extra\": 1}")?)

    let res = schema.validate(std.json.Value.parse("{\"email\": \"not-an-email\"}")?)
    assert !res.valid
    let basic = res.to_basic_json()
    let expected = std.json.Value.parse("{\"valid\": false, \"errors\": [{\"instanceLocation\": \"/email\", \"keywordLocation\": \"/properties/email/$$ref/format\", \"absoluteKeywordLocation\": \"https://example.com/types.json#/$$defs/email/format\", \"error\": \"string does not match format email\"}]}")?
    assert jsonschema.json_equal(basic, expected)
}
'#
        $consumer_test | save -f ($consumer_dir | path join "src" "consumer_tests.blood")

        do {
            cd $consumer_dir
            ^blood pkg lock
            ^blood pkg fetch
            ^blood --db .blood/test test consumer -k consumer.
        }

        rm -rf $tmp_dir
    } catch { |err|
        if ($tmp_dir | path exists) {
            rm -rf $tmp_dir
        }
        error make $err
    }
}
