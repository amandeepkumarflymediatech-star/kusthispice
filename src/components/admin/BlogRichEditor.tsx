"use client";

import React from "react";
import { CKEditor } from "@ckeditor/ckeditor5-react";
import {
  Alignment,
  Autoformat,
  BlockQuote,
  Bold,
  ClassicEditor,
  Essentials,
  FileRepository,
  Heading,
  HorizontalLine,
  Image,
  ImageCaption,
  ImageInsert,
  ImageResize,
  ImageStyle,
  ImageToolbar,
  ImageUpload,
  Italic,
  Link,
  List,
  Paragraph,
  RemoveFormat,
  Strikethrough,
  Table,
  TableToolbar,
  Underline,
  Undo,
  type Editor,
} from "ckeditor5";
import "ckeditor5/ckeditor5.css";

interface UploadLoader {
  file: Promise<File | null>;
}

class KusthiUploadAdapter {
  private loader: UploadLoader;

  constructor(loader: UploadLoader) {
    this.loader = loader;
  }

  async upload(): Promise<{ default: string }> {
    const file = await this.loader.file;
    if (!file) {
      throw new Error("No file selected for upload.");
    }
    const fd = new FormData();
    fd.append("file", file);
    const res = await fetch("/api/admin/upload", {
      method: "POST",
      body: fd,
    });
    const data = await res.json();
    if (!res.ok || !data.url) {
      throw new Error(data.error || "Image upload failed.");
    }
    return { default: data.url };
  }

  abort() {
    // no-op
  }
}

function KusthiUploadAdapterPlugin(editor: Editor) {
  const fileRepo = editor.plugins.get("FileRepository") as {
    createUploadAdapter?: (loader: UploadLoader) => KusthiUploadAdapter;
  };
  fileRepo.createUploadAdapter = (loader: UploadLoader) =>
    new KusthiUploadAdapter(loader);
}

export function BlogRichEditor({
  value,
  onChange,
  placeholder = "Write your recipe ingredients, method, chef tips, and spice lore...",
}: {
  value: string;
  onChange: (html: string) => void;
  placeholder?: string;
}) {
  return (
    <div className="kusthi-ckeditor rounded-xl overflow-hidden border border-[#E5E5E5] bg-white">
      <CKEditor
        editor={ClassicEditor}
        data={value}
        config={{
          licenseKey: "GPL",
          placeholder,
          plugins: [
            Essentials,
            Paragraph,
            Heading,
            Bold,
            Italic,
            Underline,
            Strikethrough,
            Link,
            List,
            BlockQuote,
            Alignment,
            HorizontalLine,
            Table,
            TableToolbar,
            Image,
            ImageToolbar,
            ImageCaption,
            ImageStyle,
            ImageResize,
            ImageUpload,
            ImageInsert,
            FileRepository,
            RemoveFormat,
            Autoformat,
            Undo,
          ],
          extraPlugins: [KusthiUploadAdapterPlugin],
          toolbar: [
            "heading",
            "|",
            "bold",
            "italic",
            "underline",
            "strikethrough",
            "|",
            "link",
            "insertImage",
            "insertTable",
            "blockQuote",
            "horizontalLine",
            "|",
            "bulletedList",
            "numberedList",
            "alignment",
            "|",
            "removeFormat",
            "undo",
            "redo",
          ],
          heading: {
            options: [
              { model: "paragraph", title: "Paragraph", class: "ck-heading_paragraph" },
              {
                model: "heading2",
                view: "h2",
                title: "Heading 2",
                class: "ck-heading_heading2",
              },
              {
                model: "heading3",
                view: "h3",
                title: "Heading 3",
                class: "ck-heading_heading3",
              },
              {
                model: "heading4",
                view: "h4",
                title: "Heading 4",
                class: "ck-heading_heading4",
              },
            ],
          },
          image: {
            toolbar: [
              "imageTextAlternative",
              "toggleImageCaption",
              "|",
              "imageStyle:inline",
              "imageStyle:block",
              "imageStyle:side",
            ],
          },
          table: {
            contentToolbar: ["tableColumn", "tableRow", "mergeTableCells"],
          },
        }}
        onChange={(_event, editor) => {
          onChange(editor.getData());
        }}
      />
    </div>
  );
}
