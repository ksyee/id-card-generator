export type CardLayout = "landscape" | "portrait";

export interface IdCardData {
  name: string;
  department: string;
  employeeId: string;
  dob: string;
  contact: string;
  photoUrl: string | null;
  layout?: CardLayout;
}
