/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { Layout } from './components/Layout';
import { Dashboard } from './pages/Dashboard';
import { Assets } from './pages/Assets';
import { Findings } from './pages/Findings';
import { PlaceholderPage } from './pages/PlaceholderPage';

export default function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/assets" element={<Assets />} />
          <Route path="/findings" element={<Findings />} />
          <Route path="/wireless" element={<PlaceholderPage title="Wireless Intelligence" description="Discover and analyze 802.11 networks in your vicinity. Identifying rogue APs and assessing encryption standards." />} />
          <Route path="/bluetooth" element={<PlaceholderPage title="Bluetooth Reconnaissance" description="Scan for nearby classic Bluetooth and BLE devices. Correlate MACs with known vendors." />} />
          <Route path="/reports" element={<PlaceholderPage title="Reporting" description="Generate executive summaries and technical PDFs from your findings." />} />
          <Route path="/settings" element={<PlaceholderPage title="Settings" description="Configure local inference models, network discovery parameters, and app preferences." />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}
