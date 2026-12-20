import { formatInput } from "@/lib/format-input";

import {diagnose} from "@/lib/diagnose-input";
self.onmessage = (event) => {
 const result=formatInput(event.data);
 if(result.error)try{result.error=diagnose(event.data.input)}catch{ /* Keep original error */ }
 self.postMessage(result);
};
