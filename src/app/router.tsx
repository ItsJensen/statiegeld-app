import { Route, Routes } from 'react-router-dom';
import ConnectPage from '../features/deposit/ConnectPage';
import DepositDonePage from '../features/deposit/DepositDonePage';
import DepositPage from '../features/deposit/DepositPage';
import AbTestPage from '../features/help/AbTestPage';
import HelpPage from '../features/help/HelpPage';
import HomePage from '../features/home/HomePage';
import MapPage from '../features/map/MapPage';
import RewardsPage from '../features/rewards/RewardsPage';
import StatsPage from '../features/stats/StatsPage';
import DonatePage from '../features/wallet/DonatePage';
import GoalPage from '../features/wallet/GoalPage';
import PayoutPage from '../features/wallet/PayoutPage';
import WalletPage from '../features/wallet/WalletPage';
import AppShell from './AppShell';
import NotFoundPage from './NotFoundPage';
import { ROUTES } from './routes';

/** Alle routes uit hoofdstuk 4 van het bouwplan, binnen de AppShell. */
export function AppRoutes() {
  return (
    <Routes>
      <Route element={<AppShell />}>
        <Route path={ROUTES.home} element={<HomePage />} />
        <Route path={ROUTES.map} element={<MapPage />} />
        <Route path={ROUTES.connect} element={<ConnectPage />} />
        <Route path={ROUTES.deposit} element={<DepositPage />} />
        <Route path={ROUTES.depositDone} element={<DepositDonePage />} />
        <Route path={ROUTES.wallet} element={<WalletPage />} />
        <Route path={ROUTES.donate} element={<DonatePage />} />
        <Route path={ROUTES.payout} element={<PayoutPage />} />
        <Route path={ROUTES.goal} element={<GoalPage />} />
        <Route path={ROUTES.stats} element={<StatsPage />} />
        <Route path={ROUTES.rewards} element={<RewardsPage />} />
        <Route path={ROUTES.help} element={<HelpPage />} />
        <Route path={ROUTES.abtest} element={<AbTestPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>
    </Routes>
  );
}
