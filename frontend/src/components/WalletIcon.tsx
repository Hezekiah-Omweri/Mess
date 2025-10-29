import React from 'react';
import { Icon } from '@chakra-ui/react';

const WalletIcon = (props: any) => (
  <Icon viewBox="0 0 24 24" {...props}>
    <path
      fill="currentColor"
      d="M20 4H4c-1.11 0-2 .89-2 2v12c0 1.11.89 2 2 2h16c1.11 0 2-.89 2-2V6c0-1.11-.89-2-2-2zm0 14H4v-6h16v6zm0-10H4V6h16v2zm-4 4h-2v2h2v-2zm-4 0h-2v2h2v-2z"
    />
  </Icon>
);

export default WalletIcon;