import React, { useState } from 'react';
import { TabItem, TabPanel, Tabs } from '@km-design-system/react';

export default function ReactTabsDisabledScenario() {
  const [tab, setTab] = useState<'reguler' | 'express' | 'luar-negeri' | 'kargo'>('reguler');

  return (
    <div className="kd:flex kd:flex-col kd:gap-4">
      <Tabs ariaLabel="Layanan pengiriman">
        <TabItem
          id="tab-reguler"
          controls="panel-reguler"
          active={tab === 'reguler'}
          showIcon
          showNum
          num="128"
          onClick={() => setTab('reguler')}
        >
          Reguler
        </TabItem>
        <TabItem
          id="tab-express"
          controls="panel-express"
          active={tab === 'express'}
          showNum
          num="34"
          onClick={() => setTab('express')}
        >
          Express
        </TabItem>
        <TabItem
          id="tab-luar-negeri"
          controls="panel-luar-negeri"
          active={tab === 'luar-negeri'}
          disabled
          showNum
          num="0"
          onClick={() => setTab('luar-negeri')}
        >
          Luar Negeri (Nonaktif)
        </TabItem>
        <TabItem
          id="tab-kargo"
          controls="panel-kargo"
          active={tab === 'kargo'}
          showNum
          num="19"
          onClick={() => setTab('kargo')}
        >
          Kargo Berat
        </TabItem>
      </Tabs>
      <TabPanel id="panel-reguler" labelledBy="tab-reguler" active={tab === 'reguler'}>
        Layanan Reguler: 128 resi aktif (estimasi 2–3 hari kerja).
      </TabPanel>
      <TabPanel id="panel-express" labelledBy="tab-express" active={tab === 'express'}>
        Layanan Express: 34 resi prioritas esok sampai.
      </TabPanel>
      <TabPanel id="panel-luar-negeri" labelledBy="tab-luar-negeri" active={tab === 'luar-negeri'}>
        Layanan pengiriman internasional belum diaktifkan untuk toko ini.
      </TabPanel>
      <TabPanel id="panel-kargo" labelledBy="tab-kargo" active={tab === 'kargo'}>
        Layanan Kargo Berat: 19 pengiriman partai besar (&gt;10 kg).
      </TabPanel>
      <span data-testid="tabs-disabled-active" className="kd:text-xs kd:text-foreground-muted">
        Tab aktif: {tab}
      </span>
    </div>
  );
}
