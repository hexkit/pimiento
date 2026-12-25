export type NonNullProperties<TObject> = {
  [
    TKey in keyof TObject as null extends TObject[TKey] ? TKey : never
  ]?: Exclude<TObject[TKey], null>;
} & {
  [
    TKey in keyof TObject as null extends TObject[TKey] ? never : TKey
  ]: TObject[TKey];
};
