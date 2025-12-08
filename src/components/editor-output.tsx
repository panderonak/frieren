"use client";

import { Highlight } from "@tiptap/extension-highlight";
import { Image } from "@tiptap/extension-image";
import { Link } from "@tiptap/extension-link";
import { Subscript } from "@tiptap/extension-subscript";
import { Superscript } from "@tiptap/extension-superscript";
import Typography from "@tiptap/extension-typography";
import { Underline } from "@tiptap/extension-underline";
import { EditorContent, useEditor } from "@tiptap/react";
import { StarterKit } from "@tiptap/starter-kit";
import { useEffect } from "react";
import "@/components/tiptap-node/blockquote-node/blockquote-node.scss";
import "@/components/tiptap-node/code-block-node/code-block-node.scss";
import "@/components/tiptap-node/heading-node/heading-node.scss";
import "@/components/tiptap-node/horizontal-rule-node/horizontal-rule-node.scss";
import "@/components/tiptap-node/image-node/image-node.scss";
import "@/components/tiptap-node/list-node/list-node.scss";
import "@/components/tiptap-node/paragraph-node/paragraph-node.scss";
import "@/components/tiptap-templates/simple/simple-editor.scss";

interface EditorOutputProps {
  content: string;
}

export function EditorOutput({ content }: EditorOutputProps) {
  const editor = useEditor({
    immediatelyRender: false,
    extensions: [
      StarterKit,
      Image,
      Typography,
      Link.configure({
        openOnClick: true, // Allow clicking links in read-only mode
      }),
      Underline,
      Highlight.configure({ multicolor: true }),
      Superscript,
      Subscript,
    ],
    content: "", // Start empty
    editable: false, // Read-only mode
  });

  // Update content when prop changes
  useEffect(() => {
    if (editor && content) {
      try {
        const parsed = JSON.parse(content);
        editor.commands.setContent(parsed);
      } catch (error) {
        console.error("Failed to parse content:", error);
      }
    }
  }, [editor, content]);

  if (!editor) {
    return null;
  }

  return (
    <div className="tiptap-display">
      <EditorContent editor={editor} />
    </div>
  );
}
