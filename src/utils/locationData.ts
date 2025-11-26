export interface Country {
  name: string;
  code: string;
  states: State[];
}

export interface State {
  name: string;
  code: string;
}

export const countries: Country[] = [
  {
    name: "India",
    code: "IN",
    states: [
      { name: "Kerala", code: "KL" },
      { name: "Tamil Nadu", code: "TN" },
      { name: "Karnataka", code: "KA" },
      // Add more states as needed
    ]
  },
  {
    name: "United States",
    code: "US",
    states: [
      { name: "California", code: "CA" },
      { name: "New York", code: "NY" },
      { name: "Texas", code: "TX" },
      // Add more states as needed
    ]
  }
];

export const getStatesByCountry = (countryCode: string): State[] => {
  const country = countries.find(c => c.code === countryCode);
  return country ? country.states : [];
};