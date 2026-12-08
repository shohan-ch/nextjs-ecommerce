"use client";

import Close from "@mui/icons-material/Close";
import PlayArrowRounded from "@mui/icons-material/PlayArrowRounded";
import { Box, Button, IconButton, Typography } from "@mui/material";
import type { SxProps } from "@mui/material/styles";
import React, { useEffect, useRef, useState } from "react";
import type { Variation } from "./ProductUploadByVariation";
import { useModalService } from "@/providers/ModalProvider";
import CameraAltOutlinedIcon from "@mui/icons-material/CameraAltOutlined";
import UploadAttachmentEdit, { type Attachment } from "./UploadAttachmentEdit";
type Props = {
  setState: React.Dispatch<React.SetStateAction<Variation[]>>;
  field: string;
  index: number;
  data?: Attachment[];
};

type Preview = {
  file: File;
  src: string;
};

const UploadAttachment = ({ setState, field, index, data = [] }: Props) => {
  const [previews, setPreviews] = useState<Preview[]>([]);
  const [attachments, setAttachments] = useState<Attachment[]>(data);
  const previewUrls = useRef(new Map<File, string>());
  const modalService = useModalService();

  useEffect(
    () => () => previews.forEach(({ src }) => URL.revokeObjectURL(src)),
    [previews],
  );

  useEffect(
    () => () =>
      previewUrls.current.forEach((src) => URL.revokeObjectURL(src)),
    [],
  );

  const getPreviewSrc = (file: File) => {
    let src = previewUrls.current.get(file);
    if (!src) {
      src = URL.createObjectURL(file);
      previewUrls.current.set(file, src);
    }
    return src;
  };

  const updateVariation = (files: Attachment[]) => {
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

    updateVariation(Array.from(files));
  };

  const handleRemove = (removeIndex: number) => {
    const remaining = previews.filter((_, i) => i !== removeIndex);
    setPreviews(
      remaining.map(({ file }) => ({
        file,
        src: URL.createObjectURL(file),
      })),
    );

    updateVariation(remaining.map(({ file }) => file));
  };

  const handleEditModal = (files: Attachment[]) => {
    modalService.open({
      title: "Edit Documents",
      component: (
        <UploadAttachmentEdit
          index={index}
          data={files}
          setState={setState}
          field={field}
          onDataChange={setAttachments}
          getPreviewSrc={getPreviewSrc}
        />
      ),
      width: "md",
    });
  };

  return (
    <Box sx={styles.root}>
      {/* Edit modal */}
      {attachments.length > 0 && (
        <IconButton
          onClick={() => handleEditModal(attachments)}
          sx={styles.editButton}
        >
          <CameraAltOutlinedIcon />
          <Typography variant="body2" color="success" sx={styles.editLabel}>
            {attachments.length} {field}
          </Typography>
        </IconButton>
      )}

      {attachments.length === 0 && (
        <>
          {/* Upload button */}
          <Button component="label" variant="outlined" sx={styles.uploadButton}>
            + Upload
            <Box
              component="input"
              type="file"
              multiple
              onChange={handleFileChange}
              aria-label={`Upload ${field}`}
              sx={styles.hiddenInput}
            />
          </Button>

          {/* Horizontal previews */}
          {previews.length > 0 && (
            <Box sx={styles.previewsContainer}>
              {previews.map(({ file, src }, i) => (
                <Box
                  key={`${file.name}-${file.lastModified}-${i}`}
                  sx={styles.previewItem}
                >
                  {file.type.startsWith("video/") ? (
                    <>
                      <Box
                        component="video"
                        src={src}
                        muted
                        playsInline
                        preload="metadata"
                        sx={styles.mediaPreview}
                      />

                      <PlayArrowRounded sx={styles.playIcon} />
                    </>
                  ) : file.type.startsWith("image/") ? (
                    <Box
                      component="img"
                      src={src}
                      alt={file.name}
                      sx={styles.mediaPreview}
                    />
                  ) : (
                    <Box component="span" sx={styles.fallbackText}>
                      File
                    </Box>
                  )}

                  {/* Remove button */}
                  <IconButton
                    aria-label={`Remove ${file.name}`}
                    size="small"
                    onClick={() => handleRemove(i)}
                    sx={styles.removeButton}
                  >
                    <Close sx={styles.closeIcon} />
                  </IconButton>
                </Box>
              ))}
            </Box>
          )}
        </>
      )}
    </Box>
  );
};

export default UploadAttachment;

const styles: Record<string, SxProps> = {
  root: {
    display: "flex",
    alignItems: "center",
    gap: 1,
    width: "100%",
    minWidth: 0,
  },
  editButton: {
    px: 0,
  },
  editLabel: {
    ml: 0.5,
  },
  uploadButton: {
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
  },
  hiddenInput: {
    clipPath: "inset(50%)",
    position: "absolute",
    width: 1,
    height: 1,
    overflow: "hidden",
  },
  previewsContainer: {
    display: "flex",
    alignItems: "center",
    gap: 1,
    flex: "1 1 0",
    minWidth: 0,
    overflowX: "auto",
    overflowY: "hidden",
    py: 0.25,
    scrollbarWidth: "thin",
  },
  previewItem: {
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
  },
  mediaPreview: {
    width: "100%",
    height: "100%",
    objectFit: "cover",
  },
  playIcon: {
    position: "absolute",
    top: "50%",
    left: "50%",
    transform: "translate(-50%, -50%)",
    color: "white",
    fontSize: 25,
    bgcolor: "rgba(0,0,0,0.55)",
    borderRadius: "50%",
    pointerEvents: "none",
  },
  fallbackText: {
    typography: "caption",
  },
  removeButton: {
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
  },
  closeIcon: {
    fontSize: 13,
  },
};
