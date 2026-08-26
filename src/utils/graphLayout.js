/**
 * Layout utility to arrange nodes in the knowledge graph.
 * Organizes nodes into structured thematic columns with organic offsets
 * to avoid overlap and present a premium, clean diagram.
 */
export const getLayoutedElements = (nodes, edges) => {
  const typeSpacing = {
    Person: { x: 100, y: 150, spacingY: 160 },
    Meeting: { x: 450, y: 180, spacingY: 180 },
    Decision: { x: 450, y: 700, spacingY: 140 },
    Project: { x: 800, y: 200, spacingY: 180 },
    Task: { x: 1100, y: 150, spacingY: 150 }
  };
  
  const counters = {
    Person: 0,
    Meeting: 0,
    Decision: 0,
    Project: 0,
    Task: 0
  };
  
  const positionedNodes = nodes.map((node) => {
    const type = node.type || 'Meeting';
    const config = typeSpacing[type] || { x: 500, y: 300, spacingY: 150 };
    const index = counters[type]++;
    
    let x = config.x;
    let y = config.y + (index * config.spacingY);
    
    // Add organic offsets to make connections look dynamic and clear
    if (type === 'Person') {
      x += (index % 2 === 0 ? -15 : 15);
    } else if (type === 'Task') {
      x += (index % 2 === 0 ? -25 : 25);
    } else if (type === 'Decision') {
      // Decisions fan out horizontally under meetings
      x = config.x + ((index - 1) * 280);
      y = config.y + (index % 2 === 0 ? 30 : 0);
    } else if (type === 'Meeting') {
      x += (index % 2 === 0 ? -10 : 10);
    }
    
    return {
      ...node,
      position: { x, y },
      // React Flow expectations
      data: { label: node.label, type: node.type, details: node.details },
      style: { width: 'auto' }
    };
  });
  
  return { nodes: positionedNodes, edges };
};
