import React, { useState } from 'react';
import { TabItem, TabPanel, Tabs } from '@km-design-system/react';

export default function ReactTabsBasicScenario() {
  const [tab, setTab] = useState<'semua' | 'dikirim' | 'selesai'>('semua');

  return (
    <div className="kd:flex kd:flex-col kd:gap-4">
      <Tabs ariaLabel="Status pesanan">
        <TabItem id="tab-semua" controls="panel-semua" active={tab === 'semua'} onClick={() => setTab('semua')}>
          Semua
        </TabItem>
        <TabItem id="tab-dikirim" controls="panel-dikirim" active={tab === 'dikirim'} onClick={() => setTab('dikirim')}>
          Dikirim
        </TabItem>
        <TabItem id="tab-selesai" controls="panel-selesai" active={tab === 'selesai'} onClick={() => setTab('selesai')}>
          Selesai
        </TabItem>
      </Tabs>
      <TabPanel id="panel-semua" labelledBy="tab-semua" active={tab === 'semua'}>
        Menampilkan seluruh 240 pesanan aktif.
      </TabPanel>
      <TabPanel id="panel-dikirim" labelledBy="tab-dikirim" active={tab === 'dikirim'}>
        Menampilkan 48 pesanan dalam perjalanan kurir.
      </TabPanel>
      <TabPanel id="panel-selesai" labelledBy="tab-selesai" active={tab === 'selesai'}>
        Menampilkan 192 pesanan yang sudah diterima.
      </TabPanel>
    </div>
  );
}
