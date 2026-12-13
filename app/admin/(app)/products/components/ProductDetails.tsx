"use client";

import BaseInputController from "@/componentsBase/form/BaseInputController";
import BaseUpload from "@/componentsBase/Upload/BaseUpload";
import { useConfirmService } from "@/providers/ConfirmProvider";
import { useModalService } from "@/providers/ModalProvider";
import { useSnackBar } from "@/providers/SnackbarProvider";
import {
  useCreateProductMutation,
  useUpdateProductMutation,
  type IProduct,
} from "@/store/api/admin/productApi";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Box,
  Button,
  FormLabel,
  Grid,
  IconButton,
  InputAdornment,
  MenuItem,
  Stack,
  TextField,
} from "@mui/material";
import React, { useEffect, useRef, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import ProductImagePreview from "./ProductImagePreview";
import ProductUploadSingle from "./ProductUploadSingle";
import ProductUploadByVariation from "./ProductUploadByVariation";
import { CloseOutlined } from "@mui/icons-material";

type Props = {
  data?: IProduct;
};

const ProductFormSchema = (
  image?: string,
  variationId: number | undefined = undefined,
) =>
  z.object({
    name: z.string("Name is required").trim().nonempty(),
    description: z.string("Description is required").trim().nonempty(),
    image: !variationId ? z.array(z.file(), "Image is required") : z.any(),
    video: !variationId ? z.array(z.file(), "Video is required") : z.any(),
    price: !variationId ? z.number("Price is required").min(0) : z.any(),
    quantity: !variationId ? z.number("Quantity is required").min(0) : z.any(),
  });

export type ProductFormType = z.infer<ReturnType<typeof ProductFormSchema>>;
type ValidationError = {
  property: keyof ProductFormType;
  constraints?: Record<string, string>;
};

const ProductDetails = ({ data }: Props) => {
  const variationRef = useRef<null | { variations: any }>(null);
  const [variationId, setVariationId] = useState<number | undefined>(undefined);
  const snackbar = useSnackBar();
  const confirmService = useConfirmService();
  const [createApi] = useCreateProductMutation();
  const [updateApi] = useUpdateProductMutation();
  const modal = useModalService();
  const { control, handleSubmit, setError, setValues, reset } =
    useForm<ProductFormType>({
      mode: "onChange",
      resolver: zodResolver(ProductFormSchema(data?.image, variationId)),
    });

  useEffect(() => {
    if (data) {
      setValues({
        name: data.name,
        description: data.description,
      });
    }
  }, [data, setValues]);

  const onSubmit = async (formData: ProductFormType) => {
    // console.log(variationRef.current, "variationRef");
    // console.log(formData, "formData");

    let data: any = { ...formData, variationId };
    if (variationId) {
      let variationsData = variationRef.current?.variations;
      data = { ...data, variations: variationsData };
    }

    console.log(data, "data");

    confirmService.open({
      title: "Are you sure?",
      onOk: async () => {
        try {
          // if (data) {
          //   await updateApi({ ...formData, id: data.id }).unwrap();
          // } else {
          //   await createApi(formData).unwrap();
          // }
          snackbar?.open({
            type: "success",
            message: (data ? "Updated" : "Create") + " Successfully",
          });
          modal.close();
          confirmService.close();
        } catch (error) {
          if (error) {
            const validationErrors = (
              error as { data?: { errors?: ValidationError[] } }
            )?.data?.errors;
            if (validationErrors) {
              validationErrors.forEach(({ property, constraints }) => {
                Object.values(constraints!).forEach((message) =>
                  setError(property, { message }),
                );
              });
            } else {
              console.log(error);
              snackbar?.open({
                type: "error",
                message: "Failed to save product!",
              });
            }
          }
          confirmService.close();
        }
      },
    });
  };

  const variations = [
    { id: 1, name: "Size" },
    { id: 2, name: "Color" },
    { id: 3, name: "Size & Color" },
    { id: 4, name: "Weight" },
    { id: 5, name: "Pieces" },
  ];

  const handleResetForm = () => {
    reset({
      price: undefined,
      quantity: undefined,
      image: [],
      video: [],
    });
  };

  return (
    <>
      <Box
        sx={{
          display: "flex",
          flexDirection: "column",
          height: "100%",
          maxHeight: "75vh",
          overflow: "hidden",
        }}
      >
        {/* Scrollable content */}
        <Box
          sx={{
            flex: 1,
            minHeight: 0,
            overflowY: "auto",
            p: 2,
          }}
        >
          <Grid container spacing={2}>
            <Grid size={9}>
              <BaseInputController
                placeHolder="Name"
                label="Name *"
                control={control}
                name="name"
              />
            </Grid>

            <Grid size={3}>
              <label htmlFor="variationId" style={styles.label}>
                Variation
              </label>
              <TextField
                id="variationId"
                select
                placeholder="Select Variant"
                label="Select variation"
                fullWidth
                size="small"
                value={variationId ?? ""}
                onChange={(e) => {
                  setVariationId(Number(e.target.value));
                  handleResetForm();
                }}
                slotProps={{
                  select: {
                    IconComponent: variationId ? () => null : undefined,
                    endAdornment: variationId && (
                      <InputAdornment position="end" sx={{ mr: "-8px" }}>
                        <IconButton
                          size="small"
                          edge="end"
                          onClick={(e) => {
                            e.stopPropagation();
                            setVariationId(undefined);
                          }}
                          sx={{ mr: "-20px !important" }}
                        >
                          <CloseOutlined fontSize="small" />
                        </IconButton>
                      </InputAdornment>
                    ),
                  },
                }}
              >
                {variations.map((item) => (
                  <MenuItem key={item.id} value={item.id}>
                    {item.name}
                  </MenuItem>
                ))}
              </TextField>
            </Grid>

            <Grid size={12}>
              <BaseInputController
                placeHolder="Product Description..."
                label="Description *"
                control={control}
                name="description"
                type="textArea"
                textAreaRows={6}
              />
            </Grid>
          </Grid>

          {variationId ? (
            <ProductUploadByVariation
              variationId={variationId}
              control={control}
              ref={variationRef}
            />
          ) : (
            <ProductUploadSingle control={control} />
          )}

          {/* {data?.image && <ProductImagePreview image={data.image} />} */}
        </Box>

        {/* Fixed footer */}
        <Stack
          direction="row"
          spacing={2}
          sx={{
            p: 2,
            flexShrink: 0,
            borderTop: 1,
            borderColor: "divider",
            bgcolor: "background.paper",
            justifyContent: "flex-end",
          }}
        >
          <Button variant="outlined" onClick={modal.close}>
            Cancel
          </Button>

          <Button onClick={handleSubmit(onSubmit)} variant="contained">
            {data ? "Update" : "Add"}
          </Button>
        </Stack>
      </Box>
    </>
  );
};

export default React.memo(ProductDetails);

type Styles = {
  label: React.CSSProperties;
};

const styles: Styles = {
  label: {
    color: "black",
    fontWeight: "bold",
    fontSize: "13px",
    marginBottom: "12px",
    display: "block",
  },
};
