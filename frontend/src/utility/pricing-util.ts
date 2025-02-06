export const formattedValue=(value:number) => new Intl.NumberFormat('de-DE', {
    style: 'decimal',
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(value);

  export const productCertificateOptions = [
    { label: "200", value:"200", amount: 19.99},
    { label: "1000", value: "1000", amount: 79.99 },
    { label: "10000", value: "10000", amount: 699.99 },
    { label: "50000", value:"50000", amount: 2999.99 },
    { label: "100000", value:"100000", amount: 4999.99 },
    { label: "200000", value:"200000", amount: 7999.99 }
  ];
  export const storageOptions = [
    { label: "3GB", value: "3", amount: 2.99 },
    { label: "10GB", value: "10", amount: 4.99 },
    { label: "100GB", value: "100", amount: 9.99 },
    { label: "500GB", value: "500", amount: 19.99 },
    { label: "1000GB", value: "1000", amount: 29.99 },
    { label: "2000GB", value: "2000", amount: 49.99 },
  ];