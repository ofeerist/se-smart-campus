import AvailabilityChecker from "@/components/AvailabilityChecker";
import Practice12 from '@/components/Practice12';

function App() {
  return (
    <div className="min-h-screen bg-slate-100 text-slate-900">
      {window.location.pathname === '/practice-12' ? <Practice12 /> : <AvailabilityChecker />}
    </div>
  );
}

export default App;
