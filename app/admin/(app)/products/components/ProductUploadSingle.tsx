import BaseInputController from "@/componentsBase/form/BaseInputController";
import BaseUpload from "@/componentsBase/Upload/BaseUpload";
import { Grid } from "@mui/material";
import React from "react";
import { Control } from "react-hook-form";
import { ProductFormType } from "./ProductDetails";

type Props = {
  control: Control<ProductFormType>;
  previewData?: any;
};

const ProductUploadSingle = ({ control, previewData = undefined }: Props) => {
  return (
    <>
      {/* Witout variation */}

      <Grid container spacing={2} className="mt-5">
        <Grid size={6}>
          <BaseUpload
            control={control}
            name="images"
            label="Images *"
            isMultiple
            type="drop"
            previewFiles={previewData?.images}
          />
        </Grid>
        <Grid size={6}>
          <BaseUpload
            control={control}
            name="videos"
            type="drop"
            label="Videos"
            isMultiple
            previewFiles={previewData?.videos}
          />
        </Grid>

        <Grid size={2}>
          <BaseInputController
            placeHolder="Price"
            label="Price *"
            control={control}
            name="price"
            inputType="number"
          />
        </Grid>

        <Grid size={2}>
          <BaseInputController
            placeHolder="Quantity"
            label="Quantity *"
            control={control}
            name="quantity"
            inputType="number"
          />
        </Grid>
      </Grid>
    </>
  );
};

export default ProductUploadSingle;
