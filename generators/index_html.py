def generate_index_html(wizard_state: dict) -> str:
    title = wizard_state.get("projectName", "Mein Portal")
    return (
        "<!DOCTYPE html>\n"
        '<html lang="de">\n'
        "<head>\n"
        '    <meta charset="utf-8">\n'
        '    <meta http-equiv="X-UA-Compatible" content="IE=edge">\n'
        '    <meta name="viewport" content="width=device-width, initial-scale=1, user-scalable=0">\n'
        '    <meta name="apple-mobile-web-app-capable" content="yes">\n'
        '    <meta name="mobile-web-app-capable" content="yes">\n'
        "\n"
        "    <title>" + title + "</title>\n"
        '    <link rel="stylesheet" href="../mastercode/3_20_0/css/masterportal.css">\n'
        '    <script type="module" src="../mastercode/3_20_0/js/masterportal.js"></script>\n'
        "</head>\n"
        "<body>\n"
        '    <div id="masterportal-root"></div>\n'
        "</body>\n"
        "</html>\n"
    )
