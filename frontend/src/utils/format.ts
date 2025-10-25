export const formatCount = (count: number): string => {
  if (count >= 1000000000) { // Billions
    const bValue = (count / 1000000000).toFixed(1);
    return `${bValue}B`;
  } else if (count >= 1000000) { // Millions
    const mValue = (count / 1000000).toFixed(2);
    return `${mValue}M`;
  } else if (count >= 10000) { // Thousands
    const kValue = (count / 1000).toFixed(0);
    return `${kValue}k`;
  }
  return count.toLocaleString();
};