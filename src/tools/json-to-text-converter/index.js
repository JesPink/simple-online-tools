import {renderConverter,initConverter} from '../text-json-shared/ui.js';
// Successful conversions emit trackComplete() through the shared, content-free analytics helper.
export function render(){return renderConverter('to-text');}
export async function init(){return initConverter('to-text');}
