import React, { Dispatch, SetStateAction } from "react";
import { Variation } from "./ProductUploadByVariation";

type Props = {
  setState: Dispatch<SetStateAction<Variation[]>>;
  field: string;
  index: number;
};

const FileUploadVariant = ({ setState, field, index }: Props) => {
  const handleFileChange = (
    e: React.ChangeEvent<HTMLInputElement, HTMLInputElement>,
  ) => {
    let files = e.target.files;
    setState((prev) =>
      prev.map((item, i) => (i == index ? { ...item, [field]: files } : item)),
    );
  };
  return (
    <>
      <input type="file" multiple onChange={handleFileChange} />
    </>
  );
};

export default FileUploadVariant;
