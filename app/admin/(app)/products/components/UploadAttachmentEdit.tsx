"use client";

import React, { useState } from "react";
import { Box, Grid, IconButton, Typography, Button } from "@mui/material";
import DeleteOutlineOutlinedIcon from "@mui/icons-material/DeleteOutlineOutlined";
import AddAPhotoOutlinedIcon from "@mui/icons-material/AddAPhotoOutlined";
import PlayArrowRounded from "@mui/icons-material/PlayArrowRounded";
import type { Variation } from "./ProductUploadByVariation";
import type { SxProps } from "@mui/material/styles";
import { useModalService } from "@/providers/ModalProvider";

export type Attachment = string | File;

const isVideoAttachment = (attachment: Attachment, field: string) =>
  field === "videos" ||
  (typeof attachment === "string"
    ? /\.(mp4|webm|ogg|mov|m4v)(?:$|[?#])/i.test(attachment)
    : attachment.type.startsWith("video/"));

type Preview = {
  attachment: Attachment;
  src: string;
};

type Props = {
  setState: React.Dispatch<React.SetStateAction<Variation[]>>;
  field: string;
  index: number;
  data: Attachment[];
  onDataChange: (attachments: Attachment[]) => void;
  getPreviewSrc: (file: File) => string;
};

const UploadAttachmentEdit = ({
  data,
  setState,
  field,
  index,
  onDataChange,
  getPreviewSrc,
}: Props) => {
  const modalService = useModalService();
  const maximumFields = 5;
  const [previews, setPreviews] = useState<Preview[]>(() =>
    data.map((attachment) => ({
      attachment,
      src:
        typeof attachment === "string" ? attachment : getPreviewSrc(attachment),
    })),
  );

  const updateAttachments = (attachments: Attachment[]) => {
    setPreviews(
      attachments.map((attachment) => ({
        attachment,
        src:
          typeof attachment === "string"
            ? attachment
            : getPreviewSrc(attachment),
      })),
    );
    setState((prev) =>
      prev.map((item, i) =>
        i === index ? { ...item, [field]: attachments } : item,
      ),
    );
    onDataChange(attachments);
  };

  const handleUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (file) {
      updateAttachments([
        ...previews.map(({ attachment }) => attachment),
        file,
      ]);
    }
  };

  const handleRemove = (removeIndex: number) => {
    updateAttachments(
      previews
        .filter((_, i) => i !== removeIndex)
        .map(({ attachment }) => attachment),
    );
  };

  return (
    <>
      <Grid container spacing={2}>
        {Array.from({ length: maximumFields }, (_, itemIndex) => {
          const preview = previews[itemIndex];

          return (
            <Grid
              size={3}
              key={itemIndex}
              sx={preview ? styles.previewItem : styles.uploadItem}
            >
              {preview ? (
                <>
                  {isVideoAttachment(preview.attachment, field) ? (
                    <>
                      <Box
                        component="video"
                        src={preview.src}
                        muted
                        playsInline
                        preload="metadata"
                        aria-label="Video attachment preview"
                        sx={styles.image}
                      />
                      <PlayArrowRounded sx={styles.playIcon} />
                    </>
                  ) : (
                    <Box
                      component="img"
                      src={preview.src}
                      alt={
                        typeof preview.attachment === "string"
                          ? "Attachment"
                          : preview.attachment.name
                      }
                      sx={styles.image}
                    />
                  )}
                  <Box sx={styles.actions}>
                    <IconButton
                      color="secondary"
                      aria-label="Delete attachment"
                      onClick={() => handleRemove(itemIndex)}
                    >
                      <DeleteOutlineOutlinedIcon />
                    </IconButton>
                  </Box>
                </>
              ) : (
                <Box component="label" sx={styles.uploadLabel}>
                  <Box
                    component="input"
                    type="file"
                    accept={field === "videos" ? "video/*" : "image/*"}
                    onChange={handleUpload}
                    aria-label="Upload attachment"
                    sx={styles.hiddenInput}
                  />
                  <IconButton component="span" sx={styles.uploadButton}>
                    <AddAPhotoOutlinedIcon />
                    <Typography variant="body2">Upload</Typography>
                  </IconButton>
                </Box>
              )}
            </Grid>
          );
        })}
      </Grid>

      <Button
        sx={styles.doneButton}
        variant="contained"
        color="primary"
        onClick={() => modalService.close()}
      >
        Ok
      </Button>
    </>
  );
};

export default UploadAttachmentEdit;

const styles: Record<string, SxProps> = {
  previewItem: {
    height: 160,
    position: "relative",
    "&:hover > .MuiBox-root": {
      visibility: "visible",
      transition: "ease",
      cursor: "pointer",
    },
  },
  uploadItem: {
    height: 160,
    bgcolor: "secondary.light",
  },
  image: {
    width: "100%",
    height: "100%",
    objectFit: "cover",
    background: "gray",
  },
  playIcon: {
    position: "absolute",
    top: "50%",
    left: "50%",
    transform: "translate(-50%, -50%)",
    color: "white",
    fontSize: 44,
    bgcolor: "rgba(0,0,0,0.55)",
    borderRadius: "50%",
    pointerEvents: "none",
  },
  actions: {
    position: "absolute",
    bottom: 0,
    left: 0,
    width: "100%",
    visibility: "hidden",
    display: "flex",
    justifyContent: "flex-end",
  },
  uploadLabel: {
    height: "100%",
    display: "flex",
    alignItems: "center",
    justifyContent: "center",
    cursor: "pointer",
    bgcolor: "secondary.light",
  },
  hiddenInput: {
    display: "none",
  },
  uploadButton: {
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
  },
  doneButton: {
    mt: 5,
    ml: "auto",
    display: "block",
  },
};
