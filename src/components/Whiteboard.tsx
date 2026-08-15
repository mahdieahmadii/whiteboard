import { useState } from 'react';
import { Stage, Layer, Line, Rect, Circle } from 'react-konva';
import type { KonvaEventObject } from 'konva/lib/Node';
import Toolbar from './Toolbar';

type Tool = 'pen' | 'rectangle' | 'circle' | 'line';

interface ShapeData {
  id: string;
  tool: Tool;
  points: number[]; // used by pen + line
  x?: number;        // used by rect + circle
  y?: number;
  width?: number;    // rect
  height?: number;   // rect
  radius?: number;   // circle
  color: string;
  strokeWidth: number;
}

export default function Whiteboard() {
  const [shapes, setShapes] = useState<ShapeData[]>([]);
  const [isDrawing, setIsDrawing] = useState(false);
  const [activeTool, setActiveTool] = useState<Tool>('pen');
  const [color, setColor] = useState('#000000');
  const [strokeWidth, setStrokeWidth] = useState(3);

  const handlePointerDown = (e: KonvaEventObject<PointerEvent>) => {
    const pos = e.target.getStage()?.getPointerPosition();
    if (!pos) return;
    setIsDrawing(true);

    const id = crypto.randomUUID();

    if (activeTool === 'pen' || activeTool === 'line') {
      setShapes((prev) => [
        ...prev,
        { id, tool: activeTool, points: [pos.x, pos.y], color, strokeWidth },
      ]);
    } else if (activeTool === 'rectangle') {
      setShapes((prev) => [
        ...prev,
        { id, tool: activeTool, points: [], x: pos.x, y: pos.y, width: 0, height: 0, color, strokeWidth },
      ]);
    } else if (activeTool === 'circle') {
      setShapes((prev) => [
        ...prev,
        { id, tool: activeTool, points: [], x: pos.x, y: pos.y, radius: 0, color, strokeWidth },
      ]);
    }
  };

  const handlePointerMove = (e: KonvaEventObject<PointerEvent>) => {
    if (!isDrawing) return;
    const stage = e.target.getStage();
    const point = stage?.getPointerPosition();
    if (!point) return;

    setShapes((prev) => {
      const last = prev[prev.length - 1];
      let updated: ShapeData;

      if (last.tool === 'pen') {
        updated = { ...last, points: [...last.points, point.x, point.y] };
      } else if (last.tool === 'line') {
        updated = { ...last, points: [last.points[0], last.points[1], point.x, point.y] };
      } else if (last.tool === 'rectangle') {
        updated = {
          ...last,
          width: point.x - (last.x ?? 0),
          height: point.y - (last.y ?? 0),
        };
      } else if (last.tool === 'circle') {
        const dx = point.x - (last.x ?? 0);
        const dy = point.y - (last.y ?? 0);
        updated = { ...last, radius: Math.sqrt(dx * dx + dy * dy) };
      } else {
        updated = last;
      }

      return [...prev.slice(0, -1), updated];
    });
  };

  const handlePointerUp = () => {
    setIsDrawing(false);
  };

  return (
    <div className="relative w-full h-full">
      <Toolbar
        activeTool={activeTool}
        setActiveTool={setActiveTool}
        color={color}
        setColor={setColor}
        strokeWidth={strokeWidth}
        setStrokeWidth={setStrokeWidth}
      />

      <Stage
        width={window.innerWidth}
        height={window.innerHeight}
        onPointerDown={handlePointerDown}
        onPointerMove={handlePointerMove}
        onPointerUp={handlePointerUp}
      >
        <Layer>
          {shapes.map((shape) => {
            if (shape.tool === 'pen' || shape.tool === 'line') {
              return (
                <Line
                  key={shape.id}
                  points={shape.points}
                  stroke={shape.color}
                  strokeWidth={shape.strokeWidth}
                  tension={shape.tool === 'pen' ? 0.5 : 0}
                  lineCap="round"
                  lineJoin="round"
                />
              );
            }
            if (shape.tool === 'rectangle') {
              return (
                <Rect
                  key={shape.id}
                  x={shape.x}
                  y={shape.y}
                  width={shape.width}
                  height={shape.height}
                  stroke={shape.color}
                  strokeWidth={shape.strokeWidth}
                />
              );
            }
            if (shape.tool === 'circle') {
              return (
                <Circle
                  key={shape.id}
                  x={shape.x}
                  y={shape.y}
                  radius={shape.radius}
                  stroke={shape.color}
                  strokeWidth={shape.strokeWidth}
                />
              );
            }
            return null;
          })}
        </Layer>
      </Stage>
    </div>
  );
}