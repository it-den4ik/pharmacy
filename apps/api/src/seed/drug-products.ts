export type SeedDrugProduct = {
  name: string;
  form: string;
  dosage: string;
  barcode: string | null;
};

export const SYSTEM_DRUG_PRODUCTS: SeedDrugProduct[] = [
  { name: "Ибупрофен", form: "Таблетки", dosage: "200 мг", barcode: "4603677003026" },
  { name: "Парацетамол", form: "Таблетки", dosage: "500 мг", barcode: "4603677003019" },
  { name: "Нурофен", form: "Таблетки", dosage: "200 мг", barcode: "5000158105324" },
  { name: "Нурофен", form: "Суспензия", dosage: "100 мг/5 мл", barcode: "4607025390455" },
  { name: "Амоксициллин", form: "Капсулы", dosage: "500 мг", barcode: "4602987000123" },
  { name: "Аспирин", form: "Таблетки", dosage: "500 мг", barcode: "4603677003033" },
  { name: "Супрастин", form: "Таблетки", dosage: "25 мг", barcode: "4602191000456" },
  { name: "Лоратадин", form: "Таблетки", dosage: "10 мг", barcode: "4602191000784" },
  { name: "Омепразол", form: "Капсулы", dosage: "20 мг", barcode: "4602191000913" },
  { name: "Амброксол", form: "Сироп", dosage: "15 мг/5 мл", barcode: "4602191001027" },
  { name: "Цитрамон", form: "Таблетки", dosage: "комбинированная", barcode: "4602987000451" },
  { name: "Називин", form: "Капли", dosage: "0,05%", barcode: "4602191001138" },
];
