let savedUri = "";
let savedBase64 = "";

export const setSavedUri = (uri: string) => {
  savedUri = uri;
};

export const getSavedUri = () => savedUri;

export const setSavedBase64 = (base64: string) => {
  savedBase64 = base64;
};

export const getSavedBase64 = () => savedBase64;
