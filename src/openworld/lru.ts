interface Link<K>{key:K;previous?:Link<K>;next?:Link<K>}
/** Explicit recency links avoid Map tombstone scans during long-distance streaming. */
export class LruMap<K,V> extends Map<K,V>{
 private capacity:number;private links=new Map<K,Link<K>>();private oldest?:Link<K>;private newest?:Link<K>;
 constructor(capacity:number){super();this.capacity=Math.max(1,capacity);}
 private detach(link:Link<K>){if(link.previous)link.previous.next=link.next;else this.oldest=link.next;if(link.next)link.next.previous=link.previous;else this.newest=link.previous;}
 private touch(link:Link<K>){if(this.newest===link)return;this.detach(link);link.previous=this.newest;link.next=undefined;if(this.newest)this.newest.next=link;else this.oldest=link;this.newest=link;}
 override get(key:K){const link=this.links.get(key);if(link)this.touch(link);return super.get(key);}
 override set(key:K,value:V){const existing=this.links.get(key);if(existing)this.touch(existing);else{const link:Link<K>={key,previous:this.newest};if(this.newest)this.newest.next=link;else this.oldest=link;this.newest=link;this.links.set(key,link);}super.set(key,value);if(this.size>this.capacity)this.delete(this.oldest!.key);return this;}
 override delete(key:K){const link=this.links.get(key);if(link){this.detach(link);this.links.delete(key);}return super.delete(key);}
 override clear(){super.clear();this.links.clear();this.oldest=this.newest=undefined;}
}
