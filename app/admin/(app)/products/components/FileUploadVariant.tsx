"use client";

import Close from "@mui/icons-material/Close";
import PlayArrowRounded from "@mui/icons-material/PlayArrowRounded";
import { Box, Button, IconButton } from "@mui/material";
import React, { useEffect, useRef, useState } from "react";
import { Variation } from "./ProductUploadByVariation";

type Props = {
  setState: React.Dispatch<React.SetStateAction<Variation[]>>;
  field: string;
  index: number;
};

type Preview = {
  file: File;
  src: string;
};

const FileUploadVariant = ({ setState, field, index }: Props) => {
  const [previews, setPreviews] = useState<Preview[]>([]);
  const inputRef = useRef<HTMLInputElement>(null);

  useEffect(
    () => () => previews.forEach(({ src }) => URL.revokeObjectURL(src)),
    [previews],
  );

  const updateVariation = (files: FileList) => {
    setState((prev) =>
      prev.map((item, i) => (i === index ? { ...item, [field]: files } : item)),
    );
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (!files) return;

    setPreviews(
      Array.from(files).map((file) => ({
        file,
        src: URL.createObjectURL(file),
      })),
    );

    updateVariation(files);
  };

  const handleRemove = (removeIndex: number) => {
    const remaining = previews.filter((_, i) => i !== removeIndex);
    const transfer = new DataTransfer();

    remaining.forEach(({ file }) => transfer.items.add(file));

    setPreviews(
      remaining.map(({ file }) => ({
        file,
        src: URL.createObjectURL(file),
      })),
    );

    if (inputRef.current) inputRef.current.value = "";

    updateVariation(transfer.files);
  };

  return (
    <Box
      sx={{
        display: "flex",
        alignItems: "center",
        gap: 1,
        width: "100%",
        minWidth: 0,
      }}
    >
      {/* Upload button */}
      <Button
        component="label"
        variant="outlined"
        sx={{
          width: 112,
          minWidth: 112,
          height: 40,
          flexShrink: 0,
          borderStyle: "dashed",
          borderColor: "divider",
          borderRadius: 2,
          color: "text.primary",
          bgcolor: "action.hover",
          textTransform: "none",
          fontWeight: 400,
          "&:hover": {
            borderStyle: "dashed",
            borderColor: "text.secondary",
          },
        }}
      >
        + Upload
        <Box
          component="input"
          ref={inputRef}
          type="file"
          multiple
          onChange={handleFileChange}
          aria-label={`Upload ${field}`}
          sx={{
            clipPath: "inset(50%)",
            position: "absolute",
            width: 1,
            height: 1,
            overflow: "hidden",
          }}
        />
      </Button>

      {/* Horizontal previews */}
      {previews.length > 0 && (
        <Box
          sx={{
            display: "flex",
            alignItems: "center",
            gap: 1,
            flex: "1 1 0",
            minWidth: 0,
            overflowX: "auto",
            overflowY: "hidden",
            py: 0.25,
            scrollbarWidth: "thin",
          }}
        >
          {previews.map(({ file, src }, i) => (
            <Box
              key={`${file.name}-${file.lastModified}-${i}`}
              sx={{
                position: "relative",
                width: 40,
                height: 40,
                flex: "0 0 40px",
                display: "grid",
                placeItems: "center",
                overflow: "hidden",
                border: "1px solid",
                borderColor: "divider",
                borderRadius: 1,
                bgcolor: "action.hover",
              }}
            >
              {file.type.startsWith("video/") ? (
                <>
                  <Box
                    component="video"
                    src={src}
                    muted
                    playsInline
                    preload="metadata"
                    sx={{
                      width: "100%",
                      height: "100%",
                      objectFit: "cover",
                    }}
                  />

                  <PlayArrowRounded
                    sx={{
                      position: "absolute",
                      top: "50%",
                      left: "50%",
                      transform: "translate(-50%, -50%)",
                      color: "white",
                      fontSize: 25,
                      bgcolor: "rgba(0,0,0,0.55)",
                      borderRadius: "50%",
                      pointerEvents: "none",
                    }}
                  />
                </>
              ) : file.type.startsWith("image/") ? (
                <Box
                  component="img"
                  src={src}
                  alt={file.name}
                  sx={{
                    width: "100%",
                    height: "100%",
                    objectFit: "cover",
                  }}
                />
              ) : (
                <Box component="span" sx={{ typography: "caption" }}>
                  File
                </Box>
              )}

              {/* Remove button */}
              <IconButton
                aria-label={`Remove ${file.name}`}
                size="small"
                onClick={() => handleRemove(i)}
                sx={{
                  position: "absolute",
                  top: 1,
                  right: 1,
                  zIndex: 1,
                  width: 17,
                  height: 17,
                  p: 0,
                  bgcolor: "rgba(255,255,255,0.9)",
                  color: "text.primary",
                  "&:hover": {
                    bgcolor: "white",
                  },
                }}
              >
                <Close sx={{ fontSize: 13 }} />
              </IconButton>
            </Box>
          ))}
        </Box>
      )}
    </Box>
  );
};

export default FileUploadVariant;
