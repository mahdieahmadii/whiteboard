type Tool = 'pen' | 'rectangle' | 'circle' | 'line';
interface ToolbarProps {
    activeTool: Tool;
    setActiveTool: (tool: Tool) => void;
    color: string;
    setColor: (color: string) => void;
    strokeWidth: number;
    setStrokeWidth: (width: number) => void;
}

const TOOLS: { id: Tool; label: string }[] = [
    { id: 'pen', label: '✏️ Pen' },
    { id: 'rectangle', label: '▭ Rect' },
    { id: 'circle', label: '◯ Circle' },
    { id: 'line', label: '／ Line' },
  ];

const Toolbar = ({activeTool,
    setActiveTool,
    color,
    setColor,
    strokeWidth,
    setStrokeWidth }: ToolbarProps) => {
    
    return (
        <div className="absolute top-4 left-4 z-10 flex items-center gap-3 bg-white shadow-md rounded-xl px-4 py-2 border border-gray-200">
             {TOOLS.map((tool) => (
        <button
          key={tool.id}
          onClick={() => setActiveTool(tool.id)}
          className={`px-3 py-1.5 rounded-lg text-sm font-medium transition ${
            activeTool === tool.id
              ? 'bg-blue-500 text-white'
              : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
          }`}
        >
          {tool.label}
        </button>
             ))}
            
            <div className="w-px h-6 bg-gray-300 mx-1" />
            <input
        type="color"
        value={color}
        onChange={(e) => setColor(e.target.value)}
        className="w-8 h-8 rounded cursor-pointer border-0"
      />

      <input
        type="range"
        min={1}
        max={20}
        value={strokeWidth}
        onChange={(e) => setStrokeWidth(Number(e.target.value))}
        className="w-24"
      />
      <span className="text-xs text-gray-500 w-6">{strokeWidth}px</span>
    </div>
    )



}

export default Toolbar;