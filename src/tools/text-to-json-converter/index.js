import {renderConverter,initConverter} from '../../shared/text-json/ui.js';
// Rendered markup provides .tool-container, .tool-interface, .tool-main and .tool-results.
// Successful conversions emit trackComplete() through the shared, content-free analytics helper.
export function render(){return renderConverter('to-json');}
export async function init(){return initConverter('to-json');}
