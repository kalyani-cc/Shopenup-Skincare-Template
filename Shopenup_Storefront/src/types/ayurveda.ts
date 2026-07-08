export type DoshaProfile = {
  vata: number;
  pitta: number;
  kapha: number;
  primary: string;
  balanced: boolean;
};

export type AyurvedicProduct = {
  id: string;
  title: string;
  description?: string;
  price?: number;
};
