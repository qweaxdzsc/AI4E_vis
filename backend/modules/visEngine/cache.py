"""VTK内核对象的进程内有界缓存原语。"""

from collections import OrderedDict
from typing import Generic, TypeVar

ValueT = TypeVar("ValueT")


class KernelCache(Generic[ValueT]):
    """不理解业务键含义的简单LRU缓存。"""

    def __init__(self, capacity: int = 16) -> None:
        """创建固定容量缓存，容量必须大于零。"""

        if capacity <= 0:
            raise ValueError("缓存容量必须大于零")
        self._capacity = capacity
        self._values: OrderedDict[str, ValueT] = OrderedDict()

    def get(self, key: str) -> ValueT | None:
        """读取并提升缓存项；不存在时返回None。"""

        value = self._values.get(key)
        if value is not None:
            self._values.move_to_end(key)
        return value

    def put(self, key: str, value: ValueT) -> None:
        """写入缓存并淘汰最久未使用项。"""

        self._values[key] = value
        self._values.move_to_end(key)
        while len(self._values) > self._capacity:
            self._values.popitem(last=False)

    def clear(self) -> None:
        """释放全部缓存引用，供会话结束或内存治理使用。"""

        self._values.clear()
