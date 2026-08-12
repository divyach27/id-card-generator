import CardCanvas from './CardCanvas';

export default function ResultStep() {
  return (
    <div className="p-4 border-2 border-white rounded-lg">
      <h2 className="font-[family-name:var(--font-space-mono)] text-xl mb-4 text-[#F5D91B]">
        Step 3: Your ID Card
      </h2>
      {/* uploadedImage=null shows the placeholder state */}
      <CardCanvas uploadedImage={null} />
      <div className="mt-4 flex gap-4">
        <button className="px-4 py-2 bg-[#F5D91B] text-black font-[family-name:var(--font-space-mono)] font-bold rounded">
          Download
        </button>
        <button className="px-4 py-2 bg-[#E91E8C] text-white font-[family-name:var(--font-space-mono)] font-bold rounded">
          Share to X
        </button>
      </div>
    </div>
  );
}
