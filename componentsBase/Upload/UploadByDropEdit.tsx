"use client";

import AddAPhotoOutlinedIcon from "@mui/icons-material/AddAPhotoOutlined";
import DeleteOutlineOutlinedIcon from "@mui/icons-material/DeleteOutlineOutlined";
import PlayArrowRoundedIcon from "@mui/icons-material/PlayArrowRounded";
import { Box, Grid, IconButton, Typography } from "@mui/material";
import type { SxProps, Theme } from "@mui/material/styles";
import type { ControllerRenderProps } from "react-hook-form";
import React, { useEffect, useRef, useState } from "react";

type Attachment = string | File;

type Preview = { id: string; attachment: Attachment; src: string };
type Props = {
  field: ControllerRenderProps;
  label?: string;
  previewFiles?: string[];
};

const MAX_FILES = 5;

const isAttachment = (value: unknown): value is Attachment =>
  typeof value === "string" ||
  (typeof File !== "undefined" && value instanceof File);

const getInitialAttachments = (
  fieldValue: unknown,
  previewFiles?: string[],
): Attachment[] => {
  const fieldAttachments = Array.isArray(fieldValue)
    ? fieldValue.filter(isAttachment)
    : [];
  const urls = Array.isArray(previewFiles) ? previewFiles : [];
  return [
    ...urls,
    ...fieldAttachments.filter(
      (attachment) =>
        typeof attachment !== "string" || !urls.includes(attachment),
    ),
  ].slice(0, MAX_FILES);
};

const toSlots = (items: Array<Preview | null>): Array<Preview | null> =>
  Array.from({ length: MAX_FILES }, (_, index) => items[index] ?? null);

const UploadByDropEdit = ({ field, label = "Images", previewFiles }: Props) => {
  const [previews, setPreviews] = useState<Array<Preview | null>>(() =>
    toSlots(
      getInitialAttachments(field.value, previewFiles).map(
        (attachment, index) => ({
          id: `existing-${index}`,
          attachment,
          src: typeof attachment === "string" ? attachment : "",
        }),
      ),
    ),
  );
  const initialized = useRef(false);
  const nextUploadId = useRef(0);
  const objectUrls = useRef(new Map<File, string>());
  const onChange = field.onChange;

  const getObjectUrl = (file: File) => {
    const url = objectUrls.current.get(file);
    if (url) return url;
    const newUrl = URL.createObjectURL(file);
    objectUrls.current.set(file, newUrl);
    return newUrl;
  };

  useEffect(() => {
    if (initialized.current) return;
    initialized.current = true;
    const initialAttachments = getInitialAttachments(field.value, previewFiles);
    if (initialAttachments.length > 0) onChange(initialAttachments);
  }, [field.value, onChange, previewFiles]);

  useEffect(
    () => () => {
      objectUrls.current.forEach((url) => URL.revokeObjectURL(url));
      objectUrls.current.clear();
    },
    [],
  );

  const updatePreviews = (nextPreviews: Array<Preview | null>) => {
    const slots = toSlots(nextPreviews);
    setPreviews(slots);
    field.onChange(
      slots.flatMap((preview) => (preview ? [preview.attachment] : [])),
    );
  };

  const handleUpload = (
    event: React.ChangeEvent<HTMLInputElement>,
    index: number,
  ) => {
    const file = event.target.files?.[0];
    event.target.value = "";
    if (
      !file ||
      previews[index] ||
      previews.filter(Boolean).length >= MAX_FILES
    )
      return;
    const nextPreviews = [...previews];
    nextPreviews[index] = {
      id: `upload-${nextUploadId.current++}`,
      attachment: file,
      src: getObjectUrl(file),
    };
    updatePreviews(nextPreviews);
  };

  const handleRemove = (preview: Preview, index: number) => {
    if (preview.attachment instanceof File) {
      const url = objectUrls.current.get(preview.attachment);
      if (url) {
        URL.revokeObjectURL(url);
        objectUrls.current.delete(preview.attachment);
      }
    }
    const nextPreviews = [...previews];
    nextPreviews[index] = null;
    updatePreviews(nextPreviews);
  };

  const isVideo = (attachment: Attachment) =>
    typeof attachment === "string"
      ? /\.(mp4|webm|mov|m4v|ogv)(?:$|[?#])/i.test(attachment)
      : attachment.type.startsWith("video/");
  const mediaLabel = (attachment: Attachment, video: boolean) =>
    typeof attachment === "string"
      ? `${video ? "Video" : "Image"} attachment`
      : attachment.name;

  return (
    <Grid container spacing={2}>
      {previews.map((preview, index) => (
        <Grid
          size={4}
          key={preview?.id ?? `upload-${index} + ${field.name}`}
          sx={preview ? styles.previewItem : styles.uploadItem}
        >
          {preview ? (
            <>
              {isVideo(preview.attachment) ? (
                <>
                  <Box
                    component="video"
                    src={preview.src}
                    aria-label={mediaLabel(preview.attachment, true)}
                    muted
                    playsInline
                    preload="metadata"
                    sx={styles.image}
                  />
                  <PlayArrowRoundedIcon sx={styles.playIcon} />
                </>
              ) : (
                <Box
                  component="img"
                  src={preview.src}
                  alt={mediaLabel(preview.attachment, false)}
                  sx={styles.image}
                />
              )}
              <Box className="upload-edit-actions" sx={styles.actions}>
                <IconButton
                  type="button"
                  color="secondary"
                  aria-label={`Delete attachment ${index + 1}`}
                  onClick={() => handleRemove(preview, index)}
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
                accept="image/*,video/*"
                onChange={(event: React.ChangeEvent<HTMLInputElement>) =>
                  handleUpload(event, index)
                }
                aria-label={`Upload ${label.toLowerCase()} or video`}
                sx={styles.hiddenInput}
              />
              <IconButton
                component="span"
                type="button"
                sx={styles.uploadButton}
              >
                <AddAPhotoOutlinedIcon />
                <Typography variant="body2">Upload</Typography>
              </IconButton>
            </Box>
          )}
        </Grid>
      ))}
    </Grid>
  );
};

export default UploadByDropEdit;

const styles: Record<string, SxProps<Theme>> = {
  previewItem: {
    height: 120,
    position: "relative",
    "&:hover .upload-edit-actions": {
      visibility: "visible",
      cursor: "pointer",
    },
  },
  uploadItem: { height: 120, bgcolor: "secondary.light" },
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
    width: 34,
    height: 34,
    p: 0.25,
    borderRadius: "50%",
    bgcolor: "rgba(0, 0, 0, 0.65)",
    color: "white",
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
  hiddenInput: { display: "none" },
  uploadButton: {
    display: "flex",
    flexDirection: "column",
    justifyContent: "center",
    alignItems: "center",
  },
};
