import QtQuick
import Quickshell.Io
import qs.Commons

// The search input, with the mode chip a prefix puts up (Emoji, Windows,
// Search Google…) or, while it's empty, the "? for help" hint. The keys
// that move the selection and act on rows are handled here.
Item {
  id: field
  required property var bar
  property alias input: textInput
  property int deadPending: 0

  readonly property var deadChars: ({
    [Qt.Key_Dead_Grave]: "`",
    [Qt.Key_Dead_Acute]: "'",
    [Qt.Key_Dead_Circumflex]: "^",
    [Qt.Key_Dead_Tilde]: "~",
    [Qt.Key_Dead_Diaeresis]: "\""
  })

  readonly property var deadMap: ({
    [Qt.Key_Dead_Grave]: { a: "à", A: "À", e: "è", E: "È", i: "ì", I: "Ì", o: "ò", O: "Ò", u: "ù", U: "Ù" },
    [Qt.Key_Dead_Acute]: { a: "á", A: "Á", e: "é", E: "É", i: "í", I: "Í", o: "ó", O: "Ó", u: "ú", U: "Ú", c: "ç", C: "Ç" },
    [Qt.Key_Dead_Circumflex]: { a: "â", A: "Â", e: "ê", E: "Ê", i: "î", I: "Î", o: "ô", O: "Ô", u: "û", U: "Û" },
    [Qt.Key_Dead_Tilde]: { a: "ã", A: "Ã", o: "õ", O: "Õ", n: "ñ", N: "Ñ" },
    [Qt.Key_Dead_Diaeresis]: { a: "ä", A: "Ä", e: "ë", E: "Ë", i: "ï", I: "Ï", o: "ö", O: "Ö", u: "ü", U: "Ü" }
  })

  function insertAtCursor(str) {
    if (textInput.selectedText) textInput.remove(textInput.selectionStart, textInput.selectionEnd)
    textInput.insert(textInput.cursorPosition, str)
  }

  height: bar.inputHeight

  // Paste goes through wl-paste instead of Qt's own, which reads the whole
  // clipboard on the shell's thread however big it is: an app offering an
  // endless clipboard would freeze the shell. This takes the first 4 KB and
  // gives up after a second.
  function paste(primary) {
    if (pasteProc.running) return
    pasteProc.command = ["bash", "-c", "timeout 1 wl-paste --no-newline --type text" + (primary ? " --primary" : "")
                         + " 2>/dev/null | head -c 4096"]
    pasteProc.running = true
  }

  Process {
    id: pasteProc
    stdout: StdioCollector { id: pasteOut; waitForEnd: true }
    onExited: {
      // One line, and no half character where head cut it off.
      var text = String(pasteOut.text || "").replace(/[\r\n\t]+/g, " ").replace(/[\x00-\x1f\x7f]/g, "").replace(/\ufffd$/, "")
      if (!text) return
      if (textInput.selectedText) textInput.remove(textInput.selectionStart, textInput.selectionEnd)
      textInput.insert(textInput.cursorPosition, text)
    }
  }

  Text {
    id: promptGlyph
    anchors.left: parent.left
    anchors.leftMargin: Style.space(4)
    anchors.verticalCenter: parent.verticalCenter
    text: "󰍉"
    color: field.bar.foreground
    opacity: 0.55
    font.family: field.bar.fontFamily
    font.pixelSize: Math.round(field.bar.inputFont * 1.05)
  }

  TextInput {
    id: textInput
    anchors.left: promptGlyph.right
    anchors.leftMargin: Style.spacing.md
    anchors.right: modeChip.visible ? modeChip.left : (helpHint.visible ? helpHint.left : parent.right)
    anchors.rightMargin: Style.spacing.md
    anchors.verticalCenter: parent.verticalCenter
    color: field.bar.foreground
    selectionColor: field.bar.selectedBackground
    selectedTextColor: field.bar.selectedText
    font.family: field.bar.fontFamily
    font.pixelSize: field.bar.inputFont
    clip: true
    focus: true
    onTextChanged: {
      field.bar.selectedIndex = 0
      field.bar.recompute()
    }

    Text {
      anchors.fill: parent
      verticalAlignment: Text.AlignVCenter
      visible: !textInput.text
      textFormat: Text.PlainText
      text: field.bar.t("searchPlaceholder")
      color: field.bar.foreground
      opacity: 0.4
      font: textInput.font
      elide: Text.ElideRight
    }

    // Middle-click pastes the primary selection, also through field.paste().
    MouseArea {
      anchors.fill: parent
      acceptedButtons: Qt.MiddleButton
      onPressed: function(mouse) {
        textInput.cursorPosition = textInput.positionAt(mouse.x, mouse.y)
        field.paste(true)
      }
    }

    Keys.priority: Keys.BeforeItem
    Keys.onPressed: function(event) {
      var bar = field.bar
      if (field.deadChars[event.key]) {
        field.deadPending = event.key
        event.accepted = true
        return
      }
      if (field.deadPending !== 0) {
        if (event.key === Qt.Key_Shift || event.key === Qt.Key_Control || event.key === Qt.Key_Alt
            || event.key === Qt.Key_Meta || event.key === Qt.Key_AltGr) return
        var pending = field.deadPending
        if (event.key === Qt.Key_Escape || event.key === Qt.Key_Backspace || event.key === Qt.Key_Return
            || event.key === Qt.Key_Enter || event.key === Qt.Key_Tab || event.key === Qt.Key_Delete) {
          field.deadPending = 0
        } else if (event.key === Qt.Key_Space) {
          field.deadPending = 0
          field.insertAtCursor(field.deadChars[pending] || "")
          event.accepted = true
          return
        } else if (event.text && event.text.length === 1 && !(event.modifiers & (Qt.ControlModifier | Qt.AltModifier | Qt.MetaModifier))) {
          field.deadPending = 0
          var table = field.deadMap[pending]
          field.insertAtCursor((table && table[event.text]) || ((field.deadChars[pending] || "") + event.text))
          event.accepted = true
          return
        } else {
          field.deadPending = 0
        }
      }
      if (event.matches(StandardKey.Paste)) {
        field.paste(false); event.accepted = true
      } else if (event.key === Qt.Key_Escape) {
        if (bar.inHelpTopic) bar.helpBack()
        else if (textInput.text) textInput.text = ""
        else bar.dismiss()
        event.accepted = true
      } else if (event.key === Qt.Key_Down || (event.key === Qt.Key_N && event.modifiers & Qt.ControlModifier)) {
        bar.move(1); event.accepted = true
      } else if (event.key === Qt.Key_Up || (event.key === Qt.Key_P && event.modifiers & Qt.ControlModifier)) {
        bar.move(-1); event.accepted = true
      } else if (event.key === Qt.Key_Backspace && bar.inHelpTopic && !textInput.selectedText
                 && /^\s*\?[a-z]+$/.test(textInput.text) && bar.showingHelp && !!bar.rows[0].helpTopic
                 && textInput.cursorPosition === textInput.text.length) {
        bar.helpBack(); event.accepted = true
      } else if (event.key === Qt.Key_Tab) {
        var row = bar.rows[bar.selectedIndex]
        if (row) bar.complete(row)
        event.accepted = true
      } else if (event.key === Qt.Key_Return || event.key === Qt.Key_Enter) {
        bar.activate(bar.selectedIndex); event.accepted = true
      } else if ((event.modifiers & Qt.AltModifier) && event.key >= Qt.Key_1 && event.key <= Qt.Key_9) {
        var quick = event.key - Qt.Key_1
        if (quick < Math.min(bar.quickKeys, bar.rows.length)) { bar.selectedIndex = quick; bar.activate(quick) }
        event.accepted = true
      }
    }
  }

  Rectangle {
    id: modeChip
    visible: !!field.bar.mode
    anchors.right: parent.right
    anchors.verticalCenter: parent.verticalCenter
    implicitWidth: chipRow.implicitWidth + Style.space(16)
    implicitHeight: chipRow.implicitHeight + Style.space(8)
    width: implicitWidth
    height: implicitHeight
    radius: field.bar.cornerRadius > 0 ? height / 2 : 0
    color: field.bar.selectedBackground

    Row {
      id: chipRow
      anchors.centerIn: parent
      spacing: Style.space(6)

      Text {
        anchors.verticalCenter: parent.verticalCenter
        textFormat: Text.PlainText
        text: field.bar.mode ? (field.bar.mode.icon || "") : ""
        visible: text !== ""
        color: field.bar.selectedText
        font.family: field.bar.fontFamily
        font.pixelSize: Style.font.body
      }

      Text {
        anchors.verticalCenter: parent.verticalCenter
        textFormat: Text.PlainText
        text: field.bar.mode ? field.bar.mode.label : ""
        color: field.bar.selectedText
        font.family: field.bar.fontFamily
        font.pixelSize: Style.font.bodySmall
        font.bold: true
      }
    }
  }

  Row {
    id: helpHint
    visible: !field.bar.mode && !textInput.text
    anchors.right: parent.right
    anchors.verticalCenter: parent.verticalCenter
    spacing: Style.space(6)

    Keycap { label: "?"; anchors.verticalCenter: parent.verticalCenter; foreground: field.bar.foreground; fontFamily: field.bar.fontFamily; rounded: field.bar.cornerRadius > 0 }
    Text {
      anchors.verticalCenter: parent.verticalCenter
      textFormat: Text.PlainText
      text: field.bar.t("forHelp")
      color: field.bar.foreground
      opacity: 0.45
      font.family: field.bar.fontFamily
      font.pixelSize: Style.font.caption
    }
  }
}
