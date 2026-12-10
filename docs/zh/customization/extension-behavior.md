# 贡献顺序与默认值

配置列、字段或操作时查阅本参考。模块先组装默认项与元数据，再应用宿主贡献者。

## 列表操作 {#list-operations}

| 方法 | 结果 |
| --- | --- |
| addHead / addTail | 在两端插入 |
| addByIndex(value, index) | 按零起始位置插入 |
| addBefore(value, predicate) | 匹配项前插入，无匹配放开头 |
| addAfter(value, predicate) | 匹配项后插入，无匹配放结尾 |
| dropByValue / dropByValueAll | 删除首个或全部匹配 |
| toArray | 读取最终顺序 |

属性按 name、操作按 text 定位；替换时删除原项，再插入替代项。贡献者修改收到的列表。

## 回调上下文

| 回调 | PropData.record |
| --- | --- |
| 实体属性、操作 | 一行 |
| 表单属性 | 初始创建、编辑记录 |
| 工具栏操作 | 只读当前页数组 |

getInjected 解析当前作用域服务与页面命令。单元格组件接收 record/index/prop/value；字段组件接收 modelValue/prop/record/disabled/readonly 并发出 update:modelValue；工具栏组件接收操作数据。

## 属性默认值

displayName 默认 name，permission 默认空，visible、columnVisible 默认 true。排序需要主动启用。表单 disabled、readonly 默认 false，autocomplete 为 off，id 为 name，validators 为空，isExtra 默认 false。

非 nullish 的已有值优先于 defaultValue；已有值与 defaultValue 均不可用时，布尔初值为 false，多选为空数组，数字为 null，其他控件为空字符串。创建、编辑使用独立列表，为每条记录重建。

## 可用性与呈现

permission、columnVisible 和已保存 hiddenColumns 过滤整列，visible 过滤某行值。表单可见性控制呈现，校验器继续读取控件值。操作支持 text、displayText、icon、permission、visible 及可选自定义 component。

任务指南见[列](./table-columns)、[字段](./form-fields)、[行操作](./entity-actions)、[工具栏](./toolbar-actions)。
